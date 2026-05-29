import { GraduationCap, Phone, Mail, MapPin, Clock } from "lucide-react";
import { motion } from "framer-motion";
import logoSrc from "../../assets/Schlbga logo final.png"; // Path may differ, adjust as per your setup

export function Footer() {
  // QUICK LINKS (smooth scroll navigation)
  const menuItems = [
    { name: "Home", href: "#home" },
    { name: "About Us", href: "#about" },
    { name: "Features", href: "#features" },
    { name: "Roles", href: "#roles" },
    { name: "Contact", href: "#contact" },
  ];

  // SUPPORT (ONLY 3 ITEMS)
  const supportLinks = [
    { name: "User Manual", href: "/#user-manual" },
    { name: "Terms & Conditions", href: "/term-and-conditions" },
    { name: "Privacy Policy", href: "/privacy-policy" },
  ];

  return (
    <footer id="contact" className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">

        {/* TOP GRID */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12"
        >
          {/* BRAND */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="flex items-center gap-2 mb-4">
             <div className="bg-white rounded-lg shadow p-1 flex items-center justify-center">
                           <img
                             src={logoSrc}
                             alt="School Bag ERP Logo"
                             className="w-10 h-10 object-contain"
                             style={{ minWidth: 40, minHeight: 40 }}
                           />
                         </div>
                         <span className="text-white font-semibold tracking-wide text-lg">
                           School Bag
                         </span>
            </div>

            <p className="text-gray-400 mb-6 max-w-sm">
              Modern cloud-based School Management Software built for schools of all sizes in India.
              Manage your school effortlessly.
            </p>

            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Clock className="w-4 h-4" />
              <span>24/7 Assistance Available</span>
            </div>
          </motion.div>

          {/* QUICK LINKS */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="text-white mb-4">Quick Links</h3>
            <ul className="space-y-3">
              {menuItems.map((link, i) => (
                <motion.li
                  key={link.name}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.07 }}
                >
                  <a
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                  >
                    {link.name}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* SUPPORT */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25 }}
          >
            <h3 className="text-white mb-4">Support</h3>
            <ul className="space-y-3">
              {supportLinks.map((item, i) => (
                <motion.li
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.25 + i * 0.07 }}
                >
                  <a
                    href={item.href}
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                  >
                    {item.name}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </motion.div>

        {/* CONTACT INFO */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="border-t border-gray-800 pt-8 mb-8"
        >
          <h3 className="text-white mb-6">Contact Information</h3>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={{
              hidden: { opacity: 0, y: 20 },
              show: {
                opacity: 1,
                y: 0,
                transition: { staggerChildren: 0.15 },
              },
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {/* PHONE */}
            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
              className="flex items-start gap-3"
            >
              <Phone className="w-5 h-5 text-blue-500 flex-shrink-0 mt-1" />
              <div>
                <div className="text-sm text-gray-400 mb-1">Phone</div>
                <a
                  href="tel:+919618859004"
                  className="text-white hover:text-blue-400 transition-colors"
                >
                  +91 9618859004
                </a>
              </div>
            </motion.div>

            {/* EMAIL */}
            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
              className="flex items-start gap-3"
            >
              <Mail className="w-5 h-5 text-purple-500 flex-shrink-0 mt-1" />
              <div>
                <div className="text-sm text-gray-400 mb-1">Email</div>
                <a
                  href="mailto:info@kapitechnologies.com"
                  className="text-white hover:text-purple-400 transition-colors"
                >
                  info@kapitechnologies.com
                </a>
              </div>
            </motion.div>

            {/* LOCATION */}
            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
              className="flex items-start gap-3"
            >
              <MapPin className="w-5 h-5 text-pink-500 flex-shrink-0 mt-1" />
              <div>
                <div className="text-sm text-gray-400 mb-1">Location</div>
                <div className="text-white">
                  Nagole, Hyderabad,
                  
                  Telangana, India
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* BOTTOM BAR */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4"
        >
          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} <a href="https://www.kapitechnologies.com" className="hover:text-white">www.kapitechnologies.com</a>. All rights reserved.
          </p>

          <div className="flex gap-6">
            {/* Removed cookie policy */}
            {["Privacy Policy", "Terms of Service"].map((item, i) => (
              <motion.a
                key={item}
                href={item === "Privacy Policy" ? "/privacy-policy" : "/term-and-conditions"}
                className="text-gray-400 hover:text-white text-sm transition-colors"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + i * 0.1 }}
              >
                {item}
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
