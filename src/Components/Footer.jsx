import React from 'react';
import { Mail, Phone, Facebook, Instagram, Youtube } from 'lucide-react';

export default function FixedDashboardFooter({ institutionData }) {

    // Use dummy data as fallback
    const data = institutionData || {
        mailId: "aravind.rfchh@gmail.com",
        mobileNumber: "7702948082",
        instagramUrl: "https://www.instagram.com/rfchh_software_official/",
        facebookUrl: "https://www.facebook.com/people/RFCHH-Software-Pvt-Ltd/61564830758500/",
        youtubeUrl: "https://www.youtube.com/@RFCHHSoftware",
        institutionName: "Aravind High School",
    };

    const { 
        mailId, 
        mobileNumber, 
        instagramUrl, 
        facebookUrl,
        youtubeUrl,
        institutionName 
    } = data;

    const socialLinks = [
        { Icon: Instagram, url: instagramUrl, color: 'text-pink-600', name: 'Instagram' },
        { Icon: Facebook, url: facebookUrl, color: 'text-blue-600', name: 'Facebook' },
        { Icon: Youtube, url: youtubeUrl, color: 'text-red-600', name: 'YouTube' },
    ].filter(link => link.url);

    return (
        // --- FIXED Footer Container ---
        <footer 
            className="fixed bottom-0 left-0 z-50 w-full 
                       bg-white shadow-md border-t border-gray-200"
            style={{
                // Ensure it extends fully below the sidebar area if a sidebar exists
                // Adjust if your sidebar is not 240px or if you want it to start further right
                left: '0', 
                // Add the height of the footer if you need to reserve space in the main content area
            }}
        >
            <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-3 
                            flex justify-between items-center h-14">
                
                {/* Left Section: Contact Info */}
                <div className="flex gap-4 items-center text-xs text-gray-600">
                    
                    <span className="font-semibold text-sm text-indigo-700 hidden sm:block">
                        {institutionName}
                    </span>
                    <span className="hidden sm:inline text-gray-300">|</span>

                    <a 
                        href={`mailto:${mailId}`} 
                        className="flex items-center gap-1 hover:text-indigo-500 transition"
                        title="Email Support"
                    >
                        <Mail className="w-3.5 h-3.5" />
                        <span className="hidden md:inline">{mailId}</span>
                    </a>

                    <a 
                        href={`tel:${mobileNumber}`} 
                        className="flex items-center gap-1 hover:text-indigo-500 transition"
                        title="Contact Phone"
                    >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{mobileNumber}</span>
                    </a>

                </div>
                
                {/* Right Section: Social Media Icons */}
                <div className="flex gap-2">
                    {socialLinks.map(({ Icon, url, color, name }) => (
                        <a 
                            key={name}
                            href={url}
                            target="_blank" 
                            rel="noopener noreferrer" 
                            title={`Follow us on ${name}`}
                            className="p-1.5 bg-gray-100 rounded-full transition duration-150 hover:bg-gray-200"
                        >
                            <Icon className={`w-4 h-4 ${color}`} />
                        </a>
                    ))}
                </div>
            </div>
        </footer>
    );
}