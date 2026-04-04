import React, { useCallback, useState } from 'react';
import { Header } from '../components/Header';
import { ProgressBar } from '../components/ProgressBar';
import { WizardNavigation } from '../components/WizardNavigation';
import { Step1SelectAssistantType } from '../components/Step1SelectAssistantType';
import { Step2SelectBusinessCategory } from '../components/Step2SelectBusinessCategory';
import { Step3SelectServiceType } from '../components/Step3SelectServiceType';
import { Step3bHospitalDashboard } from '../components/Step3bHospitalDashboard';
import { Step4AgentConfiguration } from '../components/Step4AgentConfiguration';
import { Step5KnowledgeInput } from '../components/Step5KnowledgeInput';
import { Step6BuildAgent } from '../components/Step6BuildAgent';
import { Step7TestAgent } from '../components/Step7TestAgent';
import { useWizardState } from '../hooks/useWizardState';

export const WizardPage = ({ onComplete }) => {
    // Determine active steps length
    const {
        currentStep,
        wizardData,
        updateWizardData,
        nextStep,
        prevStep,
    } = useWizardState(7);

    const [showHospitalDashboard, setShowHospitalDashboard] = useState(false);

    const handleBuildComplete = useCallback((result) => {
        updateWizardData('agentId', result.agentId);
        // Auto-advance to test step
        nextStep();
    }, [updateWizardData, nextStep]);

    const handleNextStep = useCallback(() => {
        let isValid = true;

        if (showHospitalDashboard) {
            // Dashboard intercepts between domain selection & agent creation
            // Handled directly inside component
            return;
        }

        switch (currentStep) {
            case 1:
                isValid = !!wizardData.assistantType;
                break;
            case 2:
                isValid = wizardData.assistantType === 'personal' || !!wizardData.businessCategory;
                // If Healthcare, trigger dashboard override
                if (isValid && wizardData.businessCategory === 'healthcare') {
                    setShowHospitalDashboard(true);
                    return;
                }
                break;
            case 3:
                isValid = wizardData.assistantType === 'personal' || !!wizardData.serviceType;
                break;
            case 4:
                isValid = wizardData.agentName.trim() && wizardData.personality && wizardData.voice && wizardData.language && wizardData.prompt.trim();
                break;
            case 5:
                isValid = !!wizardData.agentName.trim();
                break;
            case 6:
                return;
            default:
                isValid = true;
        }

        if (isValid) {
            if (currentStep < 7) {
                nextStep();
            } else if (currentStep === 7) {
                onComplete?.(wizardData);
            }
        }
    }, [currentStep, wizardData, nextStep, onComplete, showHospitalDashboard]);

    const renderStep = () => {
        if (showHospitalDashboard) {
            return (
                <Step3bHospitalDashboard 
                    data={wizardData} 
                    onComplete={() => {
                        setShowHospitalDashboard(false);
                        // Force skip to create agent logically
                        nextStep(); 
                    }}
                />
            );
        }

        switch (currentStep) {
            case 1:
                return (
                    <Step1SelectAssistantType
                        selected={wizardData.assistantType}
                        onSelect={(type) => updateWizardData('assistantType', type)}
                    />
                );
            case 2:
                return wizardData.assistantType === 'personal' ? (
                    <div className="min-h-screen flex items-center justify-center">
                        <button onClick={nextStep} className="btn-primary">Personalize Yours Now!</button>
                    </div>
                ) : (
                    <Step2SelectBusinessCategory
                        selected={wizardData.businessCategory}
                        onSelect={(category) => updateWizardData('businessCategory', category)}
                    />
                );
            case 3:
                return (
                    <Step3SelectServiceType
                        businessCategory={wizardData.businessCategory}
                        selected={wizardData.serviceType}
                        onSelect={(service) => updateWizardData('serviceType', service)}
                    />
                );
            case 4:
                return <Step4AgentConfiguration data={wizardData} onChange={updateWizardData} />;
            case 5:
                return <Step5KnowledgeInput data={wizardData} onChange={updateWizardData} />;
            case 6:
                return <Step6BuildAgent onBuildComplete={handleBuildComplete} />;
            case 7:
                return <Step7TestAgent agentId={wizardData.agentId} />;
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-white flex flex-col pb-24">
            {!showHospitalDashboard && <Header activeStep={currentStep} />}
            {!showHospitalDashboard && <ProgressBar currentStep={currentStep} totalSteps={7} />}
            <main className="flex-1">{renderStep()}</main>
            {!showHospitalDashboard && (
                <WizardNavigation
                    currentStep={currentStep}
                    totalSteps={7}
                    onPrev={prevStep}
                    onNext={handleNextStep}
                    isNextDisabled={false}
                />
            )}
        </div>
    );
};
