import {HeroSection,FeatureGrid,CallToAction} from '@landing-page';

export  function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 flex flex-col">
      <HeroSection></HeroSection>
      <FeatureGrid></FeatureGrid>
      <CallToAction></CallToAction>
    </div>
  );
}