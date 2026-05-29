import Benefits from "./Benefits";
import Communication from "./Communication";
import CoreFeatures from "./CoreFeatures";
import CTABlock from "./CTABlock";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { HomeNavbar } from "./HomeNavbar";
import { SEOIntro } from "./SEOIntro";
import { TimetableAttendance } from "./TimetableAttendance";
import { UserRoles } from "./UserRoles";
import AboutUs from "./AboutUs";
import PricingComponent from "./PricingComponent";

function HomePageLayout() {
  return (
    <div className="min-h-screen bg-white">
      <HomeNavbar/>
      <Hero />
      <SEOIntro />
      <UserRoles />
      <CoreFeatures />
      <TimetableAttendance />
      <Communication />
      <Benefits />
      <PricingComponent />
      <CTABlock />
      
      <Footer />
    </div>
  );
}

export default HomePageLayout;