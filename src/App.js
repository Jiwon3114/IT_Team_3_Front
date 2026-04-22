import { Routes, Route } from 'react-router-dom'; // 🌟 BrowserRouter 임포트 삭제
import Home from './pages/Home';
import AnalysisResult from './pages/AnalysisResult';

function App() {
  return (
    // 🌟 겉을 감싸고 있던 <BrowserRouter> 태그를 지우고 <Routes>만 남겨둬!
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/result/:id" element={<AnalysisResult />} />
    </Routes>
  );
}

export default App;