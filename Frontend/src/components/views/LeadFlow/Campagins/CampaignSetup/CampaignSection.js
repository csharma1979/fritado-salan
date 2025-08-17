import React from 'react';

const CampaignSection = ({ title, description, buttonLabel, completed, onClick }) => (
  <div className="d-flex justify-content-between align-items-center px-4 py-3 border-bottom flex-wrap">
    <div className="d-flex align-items-center flex-grow-1">
      <div className="me-3">
        <span
          className="d-inline-block rounded-circle"
          style={{
            width: '12px',
            height: '12px',
            backgroundColor: completed ? '#198754' : '#dee2e6',
          }}
        ></span>
      </div>
      <div>
        <div className="fw-semibold"><h3> {title}</h3></div>
        <p className="text-muted"> {description}</p>
      </div>
    </div>
    <div className="mt-2 mt-md-0">
      <button className="btn-db" onClick={onClick}>
        {buttonLabel}
      </button>
    </div>
  </div>
);

export default CampaignSection;
