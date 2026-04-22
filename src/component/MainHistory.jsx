import React from 'react';
import '../styles/MainHistory.css';

// 🌟 props로 damageList를 받아오도록 변경!
const MainHistory = ({ damageList = [] }) => {
  
  if (damageList.length === 0) return null; // 파손 내역이 없으면 렌더링 안 함

  return (
    <div className="maintenance-container" style={{ padding: '0 10px', marginTop: '20px' }}>
      <div className="history-timeline" style={{ marginTop: 0 }}>
        <h3 style={{ fontSize: '1.2rem', color: '#333', marginBottom: '15px' }}>감가 세부 발생 내역 (AI 분석)</h3>
        
        {damageList.map((record) => (
          <div key={record.id} className="timeline-item" style={{ marginBottom: '15px' }}>
            <div className="timeline-content" style={{ marginLeft: 0, paddingLeft: '15px', borderLeft: '4px solid #ffcc00' }}>
              <div className="timeline-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                
                <span className="part-badge" style={{ backgroundColor: '#f0f2f5', padding: '4px 10px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold', color: '#555' }}>
                  {record.category}
                </span>
                
                <span className="cost text-red" style={{ color: '#ff4d4f', fontWeight: 'bold' }}>
                  -{record.amount.toLocaleString()}원
                </span>
              </div>
              
              <h4 className="type" style={{ marginTop: '10px', fontSize: '1rem', color: '#333' }}>
                {record.reason}
              </h4>
            </div>
          </div>
        ))}
        
      </div>
    </div>
  );
};

export default MainHistory;