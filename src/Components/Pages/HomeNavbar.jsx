import { Button } from "../Pages/UI/button";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import logoSrc from "../../assets/Schlbga logo final.png"; // Path may differ, adjust as per your setup
import { useNavigate } from "react-router-dom";

export function HomeNavbar() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    { name: "Home", href: "home" },
    { name: "About Us", href: "about" },
    { name: "Features", href: "features" },
    { name: "Roles", href: "roles" },
    { name: "Contact", href: "contact" },
    { name: "Pricing", href: "pricing" },
  ];

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 80; // navbar height
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({ top: offsetPosition, behavior: "smooth" });
    }
    setIsOpen(false);
  };

  return (
    <>
      {/* Demo Credentials Banner - scrolls with page */}
      <section className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white">
        <div className="max-w-6xl mx-auto px-4 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide opacity-90">
              After your free trial
            </p>
            <p className="text-sm sm:text-base font-semibold">
              Try SchoolBag with these demo login credentials
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] sm:text-sm">
            <div className="bg-white/10 border border-white/20 rounded-md px-3 py-1.5">
              <span className="font-semibold">Student:</span>{" "}
              <span className="font-mono">KHSS1</span>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-md px-3 py-1.5">
              <span className="font-semibold">Principal:</span>{" "}
              <span className="font-mono">KHST3</span>
            </div>
            <div className="bg-white/10 border border-white/20 rounded-md px-3 py-1.5">
              <span className="font-semibold">Teacher:</span>{" "}
              <span className="font-mono">KHST5</span>
            </div>
            <div className="bg-amber-400 text-amber-900 rounded-md px-3 py-1.5 font-semibold">
              Password: <span className="font-mono">Test@123</span>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky navbar that stays on top when scrolling */}
      <nav className="sticky top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => scrollToSection("home")}
            >
              <div className="bg-white rounded-lg shadow p-1 flex items-center justify-center">
                <img
                  src={logoSrc}
                  alt="School Bag ERP Logo"
                  className="w-10 h-10 object-contain"
                  style={{ minWidth: 40, minHeight: 40 }}
                />
              </div>
              <span className="text-gray-900 font-semibold tracking-wide text-lg">
                School Bag
              </span>
            </div>

            {/* Desktop menu */}
            <div className="hidden md:flex items-center gap-8">
              {menuItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => scrollToSection(item.href)}
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  {item.name}
                </button>
              ))}
              <Button
                onClick={() => navigate("/login")}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                Login
              </Button>
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile menu */}
          {isOpen && (
            <div className="md:hidden py-4 border-t border-gray-200">
              <div className="flex flex-col gap-4">
                {menuItems.map((item) => (
                  <button
                    key={item.name}
                    onClick={() => scrollToSection(item.href)}
                    className="text-gray-600 hover:text-blue-600 transition-colors px-4 py-2 text-left"
                  >
                    {item.name}
                  </button>
                ))}
                <div className="px-4">
                  <Button
                    onClick={() => {
                      setIsOpen(false);
                      navigate("/login");
                    }}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    Login
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}