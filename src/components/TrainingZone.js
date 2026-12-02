import React from 'react';
import './trainingzone/TrainingZone.css'; // Import your CSS file for styling

function TrainingZone() {
  return (
    <div className="embedding-container">
      <embed type="text/html" src="https://training-zone.vercel.app" width="100%" height="100%"/>
    </div>
  );
}

export default TrainingZone;
