import React, { useCallback } from 'react';
import { HeroSection } from '../components/HeroSection';
import { HowItWorks } from '../components/HowItWorks';
import { UseCases } from '../components/UseCases';
import { WhyChooseUs } from '../components/WhyChooseUs';
import { CTASection } from '../components/CTASection';
import { Footer } from '../components/Footer';

export const HomePage = ({ onNavigateToWizard }) => {
    const handleCTAClick = useCallback(() => {
        onNavigateToWizard();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [onNavigateToWizard]);

    return (
        <div className="bg-white">
            <HeroSection onCTAClick={handleCTAClick} />
            <HowItWorks />
            <UseCases />
            <WhyChooseUs />
            <CTASection onCTAClick={handleCTAClick} />
            <Footer />
        </div>
    );
};
