import './StepIndicator.css';

const StepIndicator = ({ steps, currentStep }) => {
    return (
        <div className="step-indicator">
            {steps.map((step, index) => (
                <div key={index} className="step-item-wrapper">
                    <div className={`step-item ${index <= currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}>
                        <div className="step-number">
                            {index < currentStep ? '✓' : index + 1}
                        </div>
                        <div className="step-label">{step}</div>
                    </div>
                    {index < steps.length - 1 && (
                        <div className={`step-line ${index < currentStep ? 'completed' : ''}`} />
                    )}
                </div>
            ))}
        </div>
    );
};

export default StepIndicator;
