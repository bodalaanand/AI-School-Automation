import React, { useState } from 'react';
import { Users, Calendar, CheckCircle2, Gift, ShieldAlert, Zap, PhoneCall } from 'lucide-react';
import EnquiryForm from './EnquiryForm';

const PricingComponent = () => {
  const pricingData = [
    { range: "0 - 150", yearly: "9,439", monthly: "787" },
    { range: "0 - 300", yearly: "17,699", monthly: "1,475" },
    { range: "0 - 500", yearly: "23,599", monthly: "1,967" },
    { range: "0 - 600", yearly: "25,959", monthly: "2,163" },
    { range: "0 - 800", yearly: "29,499", monthly: "2,458" },
    { range: "0 - 1,000", yearly: "33,039", monthly: "2,753" },
    { range: "0 - 1,500", yearly: "41,299", monthly: "3,442" },
  ];

  const offers = [
    {
      years: 1,
      bonus: "No Free Years",
      total: 1,
      description: "Standard annual subscription with essential management tools.",
      features: ["Student Management", "Attendance Tracking", "Basic Reporting"],
    },
    {
      years: 2,
      bonus: "1 Year FREE",
      total: 3,
      description: "Pay for 2 years and get complete access for 3 years.",
      popular: false,
      features: ["All Basic Modules", "Fee Management", "SMS Integration"],
    },
    {
      years: 3,
      bonus: "2 Years FREE",
      total: 5,
      description: "Pay for 3 years and enjoy an unbelievable 5 years of service.",
      popular: true,
      features: ["All Premium Modules", "Priority Support", "Mobile App Access"],
    }
  ];

  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  const handleGetStarted = (offer) => {
    setSelectedPlan(offer);
    setIsEnquiryOpen(true);
  };

  return (
    <div id="pricing" className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-[#003366] mb-4">Choose Your School Growth Plan</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Select the plan that fits your school size. All prices below include GST.
          </p>
        </div>

        <div className="flex flex-col xl:flex-row gap-8 items-start">
          
          {/* Left: Detailed Price Table */}
          <div className="w-full xl:w-5/12 bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            <div className="bg-[#003366] p-5 text-white flex items-center gap-3">
              <Users size={22} />
              <h3 className="font-bold text-lg">Detailed Pricing (Inc. GST)</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-[#003366] text-xs uppercase tracking-wider">
                    <th className="p-4 font-bold">Members Range</th>
                    <th className="p-4 font-bold text-center">Yearly Price</th>
                    <th className="p-4 font-bold text-center">Monthly Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pricingData.map((item, index) => (
                    <tr key={index} className="hover:bg-blue-50 transition-colors">
                      <td className="p-4 text-gray-700 font-medium">{item.range}</td>
                      <td className="p-4 text-center font-bold text-[#003366]">₹{item.yearly}</td>
                      <td className="p-4 text-center text-gray-500 text-sm">₹{item.monthly}/mo</td>
                    </tr>
                  ))}
                  <tr className="bg-orange-50/50">
                    <td className="p-4 text-gray-700 font-bold italic">Above 2,000 Members</td>
                    <td colSpan="2" className="p-4 text-center">
                      <button 
                        onClick={() => setIsEnquiryOpen(true)}
                        className="flex items-center justify-center gap-2 w-full text-[#e67e22] font-bold hover:underline"
                      >
                        <PhoneCall size={16} /> Contact Sales Team
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Offer Cards */}
          <div className="w-full xl:w-7/12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {offers.map((offer, index) => (
              <div 
                key={index} 
                className={`relative p-6 rounded-2xl shadow-lg border-2 flex flex-col transition-all duration-300 hover:-translate-y-1 ${
                  offer.popular ? 'border-[#e67e22] bg-white ring-4 ring-orange-50' : 'border-gray-100 bg-white'
                }`}
              >
                {offer.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#e67e22] text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-tighter">
                    Most Recommended
                  </div>
                )}
                
                <div className="mb-5 text-center">
                  <div className={`flex items-center justify-center gap-2 mb-2 ${offer.years === 1 ? 'text-gray-500' : 'text-[#003366]'}`}>
                    <Calendar size={20} />
                    <span className="text-xl font-bold">{offer.years} Year Plan</span>
                  </div>
                  <p className="text-gray-500 text-xs leading-relaxed min-h-[40px]">{offer.description}</p>
                </div>

                <div className={`rounded-xl p-4 mb-6 flex flex-col items-center justify-center text-center ${
                  offer.years === 1 ? 'bg-gray-100 border border-gray-200' : 'bg-orange-50 border border-orange-100'
                }`}>
                  <div className={`flex items-center gap-2 font-black mb-1 ${offer.years === 1 ? 'text-gray-400' : 'text-[#e67e22]'}`}>
                    {offer.years === 1 ? <ShieldAlert size={18} /> : <Gift size={20} />}
                    <span className={offer.years === 1 ? 'text-md' : 'text-xl italic'}>{offer.bonus}</span>
                  </div>
                  <div className="text-[#003366] font-bold text-xs">
                    Validity: {offer.total} {offer.total > 1 ? 'Years' : 'Year'}
                  </div>
                </div>

                <div className="flex-grow">
                  <ul className="space-y-3 mb-8">
                    {offer.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                        <CheckCircle2 size={14} className={offer.years === 1 ? "text-gray-400" : "text-green-500"} />
                        {feat}
                      </li>
                    ))}
                  </ul>
                </div>

                <button 
                  onClick={() => handleGetStarted(offer)}
                  className={`w-full py-3 rounded-xl text-sm font-bold transition-all ${
                    offer.popular 
                    ? 'bg-[#e67e22] text-white hover:bg-[#d35400]' 
                    : offer.years === 1 
                      ? 'bg-gray-800 text-white hover:bg-black'
                      : 'bg-[#003366] text-white hover:bg-[#002244]'
                  }`}
                >
                  Get Started
                </button>
              </div>
            ))}
            
            {/* Special Note Card */}
            <div className="md:col-span-3 bg-white border border-blue-100 p-5 rounded-2xl flex flex-col md:flex-row items-center gap-4">
               <div className="bg-blue-100 p-3 rounded-full text-[#003366]">
                 <Zap size={24} />
               </div>
               <div>
                 <h4 className="font-bold text-[#003366] text-sm">Special Multi-Year Benefits</h4>
                 <p className="text-gray-600 text-xs italic">Selecting a 2 or 3 year plan locks in your current member-count pricing for the entire duration!</p>
               </div>
            </div>
          </div>

        </div>
      </div>

      {/* --- Modal Remains Same --- */}
      {isEnquiryOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden">
            <button 
              onClick={() => setIsEnquiryOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10 p-2 bg-gray-100 rounded-full"
            >✕</button>
            <div className="p-2">
              <EnquiryForm
                planName={selectedPlan?.years ? `${selectedPlan.years} Year Plan` : "General Enquiry"} 
                onClose={() => setIsEnquiryOpen(false)} 
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PricingComponent;