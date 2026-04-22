import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom'; 
import axios from 'axios';
import '../styles/Result.css';
import MainHistory from '../component/MainHistory';

const AnalysisResult = () => { 
  const { id } = useParams(); 
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchResultDetail(id);
  }, [id]);

  const fetchResultDetail = async (requestId) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/results/${requestId}`);
      const data = response.data;
      
      if (!data || Object.keys(data).length === 0) {
        throw new Error("데이터를 불러올 수 없습니다.");
      }

      const mappedData = {
        vehicle: {
          modelName: data.modelNameSnapshot || "모델 정보 없음",
          brandName: data.brandNameSnapshot || "제조사 정보 없음",
          year: data.modelYear ? `${data.modelYear}년형` : "연식 미상",
          fuel: "가솔린",
          mileage: data.mileage ? data.mileage.toLocaleString() : "0",
        },
        basePrice: 25000000, 
        predictedPrice: data.predictedPrice || 25000000,
        gradeMessage: data.resultSummary || "분석 내역이 없습니다.",
        confidenceScore: data.confidenceScore ? Math.round(data.confidenceScore * 100) : 0,
        imageUrl: data.storedPath ? `http://localhost:8080${data.storedPath}` : "https://via.placeholder.com/500x300?text=No+Image",
      };

      setResult(mappedData);
      setLoading(false);
    } catch (error) {
      console.error("데이터 로딩 실패:", error);
      setLoading(false);
    }
  };

  if (loading) return <div className="loading-text" style={{padding: '50px', textAlign: 'center'}}>리포트를 분석 중입니다...</div>;
  if (!result) return <div className="loading-text" style={{padding: '50px', textAlign: 'center'}}>데이터를 찾을 수 없습니다.</div>;

  const parseDamageDetails = (summaryStr) => {
    if (!summaryStr || summaryStr === "분석 내역이 없습니다.") return [];
    return summaryStr.split(',').map((msg, index) => {
      const match = msg.match(/\(-(\d+)만\)/);
      const amount = match ? parseInt(match[1], 10) * 10000 : 0;
      const reason = msg.replace(/\(-\d+만\)/, '').trim();
      return { id: index, category: "감가 요인", reason, amount };
    });
  };

  const damageList = parseDamageDetails(result.gradeMessage);
  const totalLoss = damageList.reduce((acc, cur) => acc + cur.amount, 0);
  const finalPrice = result.basePrice - totalLoss; 
  const statusColor = totalLoss > 1000000 ? "#ff4d4f" : totalLoss > 0 ? "#ffcc00" : "#00c8ff";

  // 🌟 여기서부터 return 시작! (함수 안에 잘 들어가 있음)
  return (
    <div className="result-container">
      <h2 className="result-title">중고차 감가 예측 리포트</h2>

      <div className="uploaded-image-section">
        <img src={result.imageUrl} alt="분석 차량" className="result-main-img" />
        <p className="image-caption">AI 분석 원본 이미지 (신뢰도: {result.confidenceScore}%)</p>
      </div>
      
      {/* 🌟 피드백 반영: 게이지 삭제하고 요약 메시지만 심플하게 */}
      <div className="grade-card" style={{ borderTop: `6px solid ${statusColor}` }}>
        <p className="grade-desc" style={{ fontSize: '1.1rem', color: '#333', textAlign: 'center' }}>
          <strong>AI 분석 요약:</strong> {result.gradeMessage}
        </p>
      </div>

      <div className="vehicle-info-card">
        {/* 🌟 피드백 반영: 브랜드명 + 모델명 합치기 */}
        <h3 className="car-name">{result.vehicle.brandName} {result.vehicle.modelName}</h3>
        <div className="vehicle-specs">
          <span>{result.vehicle.year}</span> | <span>{result.vehicle.fuel}</span> | <span>{result.vehicle.mileage}km</span>
        </div>
      </div>

      {damageList.length > 0 && <MainHistory damageList={damageList} />}

      <div className="summary-box">
        <div className="summary-item">
          <span>차량 기준 가액</span>
          <span>{result.basePrice.toLocaleString()}원</span>
        </div>
        <div className="summary-item loss" style={{color: '#ff4d4f'}}>
          <span>총 감가 예상액</span>
          <span>-{totalLoss.toLocaleString()}원</span>
        </div>
        <hr className="divider" />
        <div className="summary-item total">
          <span>최종 예상 매입가</span>
          <span className="final-price">{Math.floor(finalPrice / 10000)}만 원</span>
        </div>
      </div>

      <div className="result-actions">
        <button className="reset-btn" onClick={() => navigate('/')}>메인으로 돌아가기</button>
      </div>
    </div>
  );
};

export default AnalysisResult;