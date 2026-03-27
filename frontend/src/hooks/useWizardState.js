import { useState, useCallback } from 'react';

export const useWizardState = (totalSteps = 7) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [wizardData, setWizardData] = useState({
        assistantType: null,
        businessCategory: null,
        serviceType: null,
        agentName: '',
        personality: '',
        voice: '',
        language: '',
        prompt: '',
        knowledge: [],
        agentId: null,
    });

    const updateWizardData = useCallback((key, value) => {
        setWizardData((prev) => ({
            ...prev,
            [key]: value,
        }));
    }, []);

    const nextStep = useCallback(() => {
        if (currentStep < totalSteps) {
            setCurrentStep((prev) => prev + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [currentStep, totalSteps]);

    const prevStep = useCallback(() => {
        if (currentStep > 1) {
            setCurrentStep((prev) => prev - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [currentStep]);

    const goToStep = useCallback((step) => {
        if (step >= 1 && step <= totalSteps) {
            setCurrentStep(step);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [totalSteps]);

    const resetWizard = useCallback(() => {
        setCurrentStep(1);
        setWizardData({
            assistantType: null,
            businessCategory: null,
            serviceType: null,
            agentName: '',
            personality: '',
            voice: '',
            language: '',
            prompt: '',
            knowledge: [],
            agentId: null,
        });
    }, []);

    return {
        currentStep,
        wizardData,
        updateWizardData,
        nextStep,
        prevStep,
        goToStep,
        resetWizard,
    };
};
