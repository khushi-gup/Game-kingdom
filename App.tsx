
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import SparkyBuddy from './components/SparkyBuddy';
import { geminiService } from './services/geminiService';
import { GameMode, StoryState, QuizState } from './types';

const App: React.FC = () => {
  const [mode, setMode] = useState<GameMode>(GameMode.HOME);
  const [sparkyMsg, setSparkyMsg] = useState("Hi! I'm Sparky. Want to play a game?");
  const [isThinking, setIsThinking] = useState(false);

  // Drawing State
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawColor, setDrawColor] = useState('#3b82f6');
  const [drawSize, setDrawSize] = useState(8);

  // Story State
  const [story, setStory] = useState<StoryState>({
    currentScene: "Choose an adventure to start!",
    image: "https://picsum.photos/400/400?random=1",
    history: [],
    isLoading: false
  });

  // Quiz State
  const [quiz, setQuiz] = useState<QuizState>({
    questions: [],
    currentIndex: 0,
    score: 0,
    isFinished: false,
    isLoading: false
  });

  // --- Story Logic ---
  const handleStartStory = async (theme: string) => {
    setMode(GameMode.STORY);
    setStory(prev => ({ ...prev, isLoading: true }));
    setIsThinking(true);
    setSparkyMsg(`Creating a ${theme} story for you...`);

    try {
      const text = await geminiService.generateStory("Start the journey", theme);
      const imageUrl = await geminiService.generateImage(`Scene from a ${theme} story: ${text}`);
      
      setStory({
        currentScene: text || "Something went wrong, let's try again!",
        image: imageUrl || "https://picsum.photos/400/400?random=1",
        history: [text || ""],
        isLoading: false
      });
      setSparkyMsg("Ready! What happens next?");
      if (text) geminiService.speak(text);
    } catch (e) {
      console.error(e);
      setStory(prev => ({ ...prev, isLoading: false }));
    } finally {
      setIsThinking(false);
    }
  };

  const handleContinueStory = async (action: string) => {
    if (story.isLoading) return;
    setStory(prev => ({ ...prev, isLoading: true }));
    setIsThinking(true);
    setSparkyMsg("Thinking about that...");

    try {
      const text = await geminiService.generateStory(action, "current");
      const imageUrl = await geminiService.generateImage(text || "");
      
      setStory(prev => ({
        currentScene: text || prev.currentScene,
        image: imageUrl || prev.image,
        history: [...prev.history, text || ""],
        isLoading: false
      }));
      setSparkyMsg("Wow! What next?");
      if (text) geminiService.speak(text);
    } catch (e) {
      console.error(e);
      setStory(prev => ({ ...prev, isLoading: false }));
    } finally {
      setIsThinking(false);
    }
  };

  // --- Quiz Logic ---
  const handleStartQuiz = async (cat: string) => {
    setMode(GameMode.QUIZ);
    setQuiz({ questions: [], currentIndex: 0, score: 0, isFinished: false, isLoading: true });
    setIsThinking(true);
    setSparkyMsg(`Gathering questions about ${cat}...`);

    try {
      const questions = await geminiService.generateQuiz(cat);
      setQuiz({ questions, currentIndex: 0, score: 0, isFinished: false, isLoading: false });
      setSparkyMsg("First question! You can do it!");
      if (questions[0]) geminiService.speak(questions[0].question);
    } catch (e) {
      console.error(e);
      setQuiz(prev => ({ ...prev, isLoading: false }));
    } finally {
      setIsThinking(false);
    }
  };

  const handleAnswer = (option: string) => {
    const currentQ = quiz.questions[quiz.currentIndex];
    const isCorrect = option === currentQ.correctAnswer;
    
    if (isCorrect) {
      setQuiz(prev => ({ ...prev, score: prev.score + 1 }));
      setSparkyMsg("Correct! Great job!");
      geminiService.speak("Correct! Great job!");
    } else {
      setSparkyMsg(`Nice try! The right answer was ${currentQ.correctAnswer}.`);
      geminiService.speak(`Nice try! The right answer was ${currentQ.correctAnswer}.`);
    }

    setTimeout(() => {
      if (quiz.currentIndex + 1 < quiz.questions.length) {
        setQuiz(prev => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
        setSparkyMsg("Next one!");
        geminiService.speak(quiz.questions[quiz.currentIndex + 1].question);
      } else {
        setQuiz(prev => ({ ...prev, isFinished: true }));
        setSparkyMsg(`You're done! Score: ${quiz.score + (isCorrect ? 1 : 0)} / ${quiz.questions.length}`);
      }
    }, 2000);
  };

  // --- Drawing Logic ---
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.beginPath();
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;
    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = (e as React.MouseEvent).clientX - rect.left;
      y = (e as React.MouseEvent).clientY - rect.top;
    }

    ctx.lineWidth = drawSize;
    ctx.lineCap = 'round';
    ctx.strokeStyle = drawColor;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setSparkyMsg("Fresh paper! Draw something new!");
  };

  const handleAnalyzeDrawing = async () => {
    if (!canvasRef.current || isThinking) return;
    setIsThinking(true);
    setSparkyMsg("Let me see... looking with my magic eyes...");
    
    try {
      // Capture drawing as base64
      const dataUrl = canvasRef.current.toDataURL('image/png');
      const base64 = dataUrl.split(',')[1];
      
      const feedback = await geminiService.analyzeDrawing(base64);
      if (feedback) {
        setSparkyMsg(feedback);
        geminiService.speak(feedback);
      }
    } catch (e) {
      console.error(e);
      setSparkyMsg("Oops! My magic vision is fuzzy. Try again!");
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <Layout onHomeClick={() => setMode(GameMode.HOME)}>
      <SparkyBuddy message={sparkyMsg} isThinking={isThinking} />

      {mode === GameMode.HOME && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-500">
          <div className="p-8 bg-blue-100 rounded-3xl border-4 border-blue-200 hover:scale-105 transition-transform cursor-pointer shadow-lg"
               onClick={() => handleStartStory("Space Jungle")}>
            <div className="text-6xl mb-4">🚀</div>
            <h2 className="text-2xl font-bold text-blue-800">Story Adventure</h2>
            <p className="text-blue-600 mt-2">Go on a magical journey through space and jungles!</p>
          </div>

          <div className="p-8 bg-purple-100 rounded-3xl border-4 border-purple-200 hover:scale-105 transition-transform cursor-pointer shadow-lg"
               onClick={() => { setMode(GameMode.DRAW); setSparkyMsg("Pick a color and draw something magical!"); }}>
            <div className="text-6xl mb-4">🎨</div>
            <h2 className="text-2xl font-bold text-purple-800">Magic Draw</h2>
            <p className="text-purple-600 mt-2">I can guess what you draw with my magic AI eyes!</p>
          </div>

          <div className="p-8 bg-orange-100 rounded-3xl border-4 border-orange-200 hover:scale-105 transition-transform cursor-pointer shadow-lg"
               onClick={() => handleStartQuiz("Animals and Nature")}>
            <div className="text-6xl mb-4">🦁</div>
            <h2 className="text-2xl font-bold text-orange-800">Animal Quiz</h2>
            <p className="text-orange-600 mt-2">Test your brain with animal fun facts!</p>
          </div>

          <div className="p-8 bg-green-100 rounded-3xl border-4 border-green-200 hover:scale-105 transition-transform cursor-pointer shadow-lg"
               onClick={() => handleStartQuiz("Math Puzzles")}>
            <div className="text-6xl mb-4">🔢</div>
            <h2 className="text-2xl font-bold text-green-800">Math Magic</h2>
            <p className="text-green-600 mt-2">Become a numbers wizard with Sparky!</p>
          </div>
        </div>
      )}

      {mode === GameMode.STORY && (
        <div className="flex flex-col items-center">
          <div className="w-full max-w-md aspect-square bg-slate-200 rounded-3xl mb-6 overflow-hidden shadow-2xl relative border-8 border-white">
            {story.isLoading && (
              <div className="absolute inset-0 bg-white/40 flex items-center justify-center backdrop-blur-sm z-10">
                <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
            <img src={story.image || "https://picsum.photos/400/400"} alt="Scene" className="w-full h-full object-cover" />
          </div>
          
          <div className="bg-blue-50 p-6 rounded-3xl w-full mb-8 border-2 border-blue-100">
            <p className="text-xl md:text-2xl leading-relaxed text-blue-900 font-medium italic text-center">
              "{story.currentScene}"
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <button onClick={() => handleContinueStory("Go explore the cave")} className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-4 px-6 rounded-2xl shadow-lg transition-all active:scale-95 text-lg">🔦 Explore Cave</button>
            <button onClick={() => handleContinueStory("Say hello to the forest friend")} className="bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-6 rounded-2xl shadow-lg transition-all active:scale-95 text-lg">👋 Say Hello</button>
            <button onClick={() => handleContinueStory("Look for shiny treasures")} className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-4 px-6 rounded-2xl shadow-lg transition-all active:scale-95 text-lg">💎 Find Treasure</button>
            <button onClick={() => handleContinueStory("Wait and listen carefully")} className="bg-sky-500 hover:bg-sky-600 text-white font-bold py-4 px-6 rounded-2xl shadow-lg transition-all active:scale-95 text-lg">👂 Listen Closely</button>
          </div>
        </div>
      )}

      {mode === GameMode.DRAW && (
        <div className="flex flex-col items-center">
          <div className="w-full flex justify-center mb-4 gap-2 flex-wrap">
            {['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#000000'].map(color => (
              <button
                key={color}
                onClick={() => setDrawColor(color)}
                className={`w-10 h-10 rounded-full border-4 ${drawColor === color ? 'border-white scale-125 shadow-lg' : 'border-transparent'}`}
                style={{ backgroundColor: color }}
              />
            ))}
            <button onClick={clearCanvas} className="bg-slate-200 px-4 py-2 rounded-full font-bold text-slate-700 hover:bg-slate-300">🗑️ Clear</button>
          </div>

          <div className="w-full max-w-lg aspect-video bg-white rounded-3xl border-8 border-blue-50 shadow-inner overflow-hidden relative cursor-crosshair">
            <canvas
              ref={canvasRef}
              width={600}
              height={400}
              className="w-full h-full"
              onMouseDown={startDrawing}
              onMouseUp={stopDrawing}
              onMouseMove={draw}
              onTouchStart={startDrawing}
              onTouchEnd={stopDrawing}
              onTouchMove={draw}
            />
          </div>

          <div className="mt-8">
            <button
              onClick={handleAnalyzeDrawing}
              disabled={isThinking}
              className={`bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold py-6 px-12 rounded-full text-2xl shadow-xl transition-all transform ${isThinking ? 'opacity-50 scale-95' : 'hover:scale-105 active:scale-95'}`}
            >
              ✨ Magic Sparkle! ✨
            </button>
          </div>
        </div>
      )}

      {mode === GameMode.QUIZ && (
        <div className="flex flex-col items-center">
          {quiz.isLoading ? (
            <div className="flex flex-col items-center py-20">
               <div className="w-16 h-16 border-4 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
               <p className="mt-4 text-orange-600 font-bold">Sparky is fetching questions...</p>
            </div>
          ) : quiz.isFinished ? (
            <div className="text-center py-12">
               <div className="text-8xl mb-6">🏆</div>
               <h2 className="text-4xl font-bold text-purple-800 mb-4">Quiz Complete!</h2>
               <p className="text-2xl text-purple-600 mb-8">You got {quiz.score} out of {quiz.questions.length} correct!</p>
               <button onClick={() => setMode(GameMode.HOME)} className="bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold py-4 px-12 rounded-3xl text-xl shadow-xl transition-all">Play Again</button>
            </div>
          ) : (
            <>
              <div className="w-full bg-slate-100 h-4 rounded-full mb-8 overflow-hidden border-2 border-white shadow-inner">
                <div className="bg-orange-400 h-full transition-all duration-500" style={{ width: `${((quiz.currentIndex + 1) / quiz.questions.length) * 100}%` }}></div>
              </div>
              <div className="bg-orange-50 p-8 rounded-[2rem] w-full border-4 border-orange-100 shadow-lg mb-10">
                <h3 className="text-2xl md:text-3xl font-bold text-orange-900 text-center mb-6">{quiz.questions[quiz.currentIndex]?.question}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {quiz.questions[quiz.currentIndex]?.options.map((opt, i) => (
                    <button key={i} onClick={() => handleAnswer(opt)} className="bg-white hover:bg-orange-400 hover:text-white text-orange-800 font-bold py-6 px-4 rounded-3xl border-2 border-orange-200 shadow-md transition-all active:scale-95 text-xl">{opt}</button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </Layout>
  );
};

export default App;
