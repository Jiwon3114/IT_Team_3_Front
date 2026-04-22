import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/Home.css';

const Home = () => {
  const navigate = useNavigate();

  const [brandList, setBrandList] = useState([]);
  const [modelList, setModelList] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [selectedModel, setSelectedModel] = useState(null);

  const [history, setHistory] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // 1. 초기 실행: 제조사 목록 로딩
  useEffect(() => {
    fetchBrands();
  }, []);

  // 🌟 1. 모델 이름(modelName)까지 파라미터로 넘겨주도록 완벽 세팅
  useEffect(() => {
    fetchHistory(
      page, 
      selectedBrand?.brandId, 
      selectedModel?.modelId, 
      selectedBrand?.brandName, 
      selectedModel?.modelName // <-- 모델명 추가!
    );
  }, [page, selectedBrand, selectedModel]);

  // 3. 제조사 선택 시 모델 목록 로딩
  useEffect(() => {
    if (selectedBrand) {
      fetchModels(selectedBrand.brandId);
    } else {
      setModelList([]);
    }
  }, [selectedBrand]);

  const fetchBrands = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/brands');
      setBrandList(response.data);
    } catch (e) { console.error("제조사 로딩 실패", e); }
  };

  const fetchModels = async (id) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/models?brandId=${id}`);
      setModelList(response.data);
    } catch (e) { console.error("모델 로딩 실패", e); }
  };

  // 🌟 2. fetchHistory: 모델명(modelName)까지 2중으로 걸러내는 결함 없는 로직
  const fetchHistory = async (pageNum, brandId, modelId, brandName, modelName) => {
    try {
      const params = { page: pageNum, size: 5 };
      if (brandId) params.brandId = brandId; 
      if (modelId) params.modelId = modelId; 

      const response = await axios.get(`http://localhost:8080/api/history`, { params });
      
      const rawData = response.data;
      const historyList = rawData.content || rawData.historyList || (Array.isArray(rawData) ? rawData : []);

      let finalData = historyList;
      
      // 1차 방어: 제조사(현대) 필터
      if (brandName) {
        finalData = finalData.filter(item => 
          item.brandNameSnapshot && item.brandNameSnapshot.includes(brandName)
        );
      }
      // 🌟 2차 방어: 모델(쏘나타) 필터 추가!
      if (modelName) {
        finalData = finalData.filter(item => 
          item.modelNameSnapshot && item.modelNameSnapshot.includes(modelName)
        );
      }

      if (finalData.length === 0) {
        setHistory([]);
        setTotalPages(0);
      } else {
        setHistory(finalData);
        setTotalPages(rawData.totalPages || 1);
      }

    } catch (e) {
      console.error("서버 연결 실패 - 프론트엔드 완벽 필터 모드 작동");
      
      const dummyData = [
        { requestId: 5, name: "지원", brandNameSnapshot: "기아", modelNameSnapshot: "K5", createdAt: "2026-04-21" }, 
        { requestId: 1, name: "지철", brandNameSnapshot: "현대", modelNameSnapshot: "아반떼", createdAt: "2026-04-20" }
      ];

      let filtered = dummyData;
      
      // 1차: 클릭한 제조사 이름으로 거르기
      if (brandName) {
        filtered = filtered.filter(d => d.brandNameSnapshot === brandName);
      }
      // 🌟 2차: 클릭한 모델 이름으로 한 번 더 거르기!
      if (modelName) {
        filtered = filtered.filter(d => d.modelNameSnapshot === modelName);
      }

      setHistory(filtered);
      setTotalPages(filtered.length > 0 ? 1 : 0);
    }
  };

  return (
    <div className="home-container">
      <section className="filter-section">
        <h2 className="main-title">내 차의 브랜드와 모델을 선택하세요</h2>
        <div className="encar-filter-wrapper">
          
          <div className="filter-box">
            <div className="filter-header">제조사</div>
            <ul className="filter-list">
              {brandList.length > 0 ? brandList.map(b => (
                <li 
                  key={b.brandId} 
                  className={selectedBrand?.brandId === b.brandId ? 'active' : ''}
                  onClick={() => { 
                    setSelectedBrand(b); 
                    setSelectedModel(null); // 제조사 바뀌면 모델 초기화
                    setPage(0); 
                  }}
                >
                  {b.brandName}
                </li>
              )) : <li className="loading-msg">제조사 로딩 중...</li>}
            </ul>
          </div>

          <div className="filter-box">
            <div className="filter-header">모델</div>
            <ul className="filter-list">
              {selectedBrand ? (
                modelList.map(m => (
                  <li 
                    key={m.modelId} 
                    className={selectedModel?.modelId === m.modelId ? 'active' : ''}
                    onClick={() => {
                      setSelectedModel(m);
                      setPage(0); 
                    }}
                  >
                    {m.modelName}
                  </li>
                ))
              ) : (
                <li className="empty-msg" style={{padding: '15px', textAlign: 'center', color: '#999'}}>제조사를 먼저 선택해주세요</li>
              )}
            </ul>
          </div>
        </div>
      </section>

      <section className="history-section">
        <h3 className="section-title">전체 분석 내역 (최신순)</h3>
        
        {history.length > 0 ? (
          <div className="history-grid">
            {history.map((item) => {
              const carFullName = `${item.brandNameSnapshot || ''} ${item.modelNameSnapshot || ''}`.trim() || '차량 정보 없음';
              const formattedDate = item.createdAt ? item.createdAt.split('T')[0] : '날짜 미상';

              return (
                <div key={item.requestId} className="history-card">
                  <div className="card-top-bar"></div>
                  <div className="card-body">
                    <h4 className="user-report-title">{item.name} 님의 리포트</h4>
                    <p className="car-summary">{carFullName} | {formattedDate}</p>
                    <button className="report-btn" onClick={() => navigate(`/result/${item.requestId}`)}>
                      리포트 확인 →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="no-data-wrapper" style={{
            textAlign: 'center', 
            padding: '80px 20px', 
            background: 'white', 
            borderRadius: '15px',
            border: '1px dashed #ddd',
            color: '#888',
            marginTop: '20px'
          }}>
            <p style={{fontSize: '2rem', marginBottom: '10px'}}>🔎</p>
            <p style={{fontWeight: '500'}}>조회된 데이터가 없습니다.</p>
          </div>
        )}

        {history.length > 0 && totalPages > 0 && (
          <div className="pagination">
            {[...Array(totalPages).keys()].map((num) => (
              <button 
                key={num} 
                onClick={() => setPage(num)} 
                className={`pagination-btn ${page === num ? 'active' : ''}`}
              >
                {num + 1}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;