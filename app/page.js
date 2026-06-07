'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('farmers');
  const [scrollY, setScrollY] = useState(0);
  const [openFaq, setOpenFaq] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    
    fetch('/api/me')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Not logged in');
      })
      .then(data => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <main className="flex min-h-screen flex-col items-center bg-black text-white overflow-x-hidden">
      {/* Hero Section with Enhanced Glassy Effect */}
      <section className="relative w-full h-screen flex items-center justify-center overflow-hidden">
        {/* Animated Background with Glass Morphism */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-green-900/30 via-black to-orange-900/30"></div>
          <div className="absolute inset-0 bg-[url('/mayank.png')] bg-center bg-cover opacity-30"></div>
          
          {/* Glassy Overlay Circles */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
          
          {/* Floating particles */}
          <div className="absolute inset-0">
            {[...Array(30)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 bg-green-400/30 rounded-full animate-pulse"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${2 + Math.random() * 3}s`
                }}
              />
            ))}
          </div>
        </div>

        {/* Glassy Content Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div 
            className="text-center p-12" 
            style={{ transform: `translateY(${scrollY * 0.3}px)` }}
          >
            <div className="mb-8">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-8 leading-tight">
                <span className="text-orange-500 bg-clip-text drop-shadow-2xl">
                  BharatAgro
                </span>
              </h1>
              <p className="text-lg md:text-xl text-gray-200 max-w-4xl mx-auto leading-relaxed font-light">
                Connecting farmers directly to buyers to bypass traditional mandis and offer better prices
              </p>
            </div>

            {/* Enhanced CTA Buttons with Glassy Effect */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mt-12 min-h-[80px]">
              {!loading && user ? (
                <Link
                  href={`/dashboard/${user.role?.toLowerCase() === 'farmer' ? 'farmer' : 'buyer'}`}
                  className="group relative backdrop-blur-xl bg-gradient-to-r from-green-500/80 to-green-600/80 text-white px-10 py-5 rounded-2xl font-bold text-xl hover:from-green-600/90 hover:to-green-700/90 transition-all duration-300 transform hover:scale-110 border border-green-400/30"
                >
                  <span className="relative z-10 flex items-center gap-3">
                    🚀 Go to Dashboard
                  </span>
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-2xl"></div>
                </Link>
              ) : !loading && (
                <>
                  <Link
                    href="/register?role=farmer"
                    className="group relative backdrop-blur-xl bg-gradient-to-r from-green-500/80 to-green-600/80 text-white px-10 py-5 rounded-2xl font-bold text-xl hover:from-green-600/90 hover:to-green-700/90 transition-all duration-300 transform hover:scale-110 border border-green-400/30"
                  >
                    <span className="relative z-10 flex items-center gap-3">
                      🌾 Add Produce
                    </span>
                    <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-2xl"></div>
                  </Link>
                  <Link
                    href="/register?role=buyer"
                    className="group relative backdrop-blur-xl bg-white/10 border-2 border-orange-400/50 text-orange-500 px-10 py-5 rounded-2xl font-bold text-xl hover:bg-orange-500/80 hover:text-white hover:border-orange-500 transition-all duration-300 transform hover:scale-110"
                  >
                    <span className="relative z-10 flex items-center gap-3">
                      🛒 Find Great Deals
                    </span>
                  </Link>
                </>
              )}
            </div>

            {/* Stats with Glassy Cards */}
            <div className="grid grid-cols-3 gap-6 mt-20 max-w-4xl mx-auto">
              {[
                { value: '1K+', label: 'Partner Farmers', color: 'green' },
                { value: '50K+', label: 'Happy Buyers', color: 'orange' },
                { value: '100T+', label: 'Produce Sold', color: 'blue' }
              ].map((stat, idx) => (
                <div 
                  key={idx}
                  className=""
                >
                  <div className={`text-3xl font-extrabold text-${stat.color}-400 mb-2`}>{stat.value}</div>
                  <div className="text-gray-300 text-sm font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        {/* <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/50 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div> */}
      </section>

      {/* Features Section with Enhanced Glass Effect */}
      <section className="py-32 w-full relative">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-900/50 to-black"></div>
        
        {/* Glowing orbs */}
        <div className="absolute top-0 left-1/4 w-64 h-64 bg-green-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-extrabold mb-6">
              <span className="bg-gradient-to-r from-green-400 via-emerald-400 to-orange-400 bg-clip-text text-transparent">
                Why Choose BharatAgro?
              </span>
            </h2>
            <p className="text-lg text-gray-300 max-w-3xl mx-auto font-light">
              Join the movement to connect farmers and buyers directly for smart, sustainable agriculture
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Fair Pricing",
                desc: "Get the best prices by cutting out middlemen. Transparent pricing for both farmers and buyers!",
                icon: "💰",
                color: "green",
                gradient: "from-green-500/20 to-emerald-500/20"
              },
              {
                title: "Direct Connection",
                desc: "Help farmers sell directly to buyers while providing fresh produce to those who need them.",
                icon: "🌱",
                color: "orange",
                gradient: "from-orange-500/20 to-red-500/20"
              },
              {
                title: "Bank-Grade Secure",
                desc: "Enterprise-level security with encrypted transactions, verified users, and comprehensive protection.",
                icon: "🛡️",
                color: "blue",
                gradient: "from-blue-500/20 to-cyan-500/20"
              },
              {
                title: "24/7 Support",
                desc: "Round-the-clock customer support, dedicated account managers, and comprehensive assistance.",
                icon: "🎧",
                color: "purple",
                gradient: "from-purple-500/20 to-pink-500/20"
              },
              {
                title: "Smart Matching",
                desc: "AI-powered recommendations to connect farmers with nearby buyers for efficient produce redistribution.",
                icon: "🎯",
                color: "pink",
                gradient: "from-pink-500/20 to-rose-500/20"
              },
              {
                title: "Instant Settlements",
                desc: "Lightning-fast payments, multiple payment options, and instant settlement of your earnings.",
                icon: "⚡",
                color: "yellow",
                gradient: "from-yellow-500/20 to-amber-500/20"
              }
            ].map((feature, index) => (
              <div 
                key={index} 
                className={`group relative backdrop-blur-xl bg-gradient-to-br ${feature.gradient} p-8 rounded-3xl border border-white/10 hover:border-${feature.color}-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-3 overflow-hidden`}
              >
                {/* Glassy overlay on hover */}
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-all duration-500"></div>
                
                <div className="relative z-10">
                  <div className="text-6xl mb-6 transform group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <h3 className={`text-xl font-bold mb-4 text-white group-hover:text-${feature.color}-400 transition-colors`}>
                    {feature.title}
                  </h3>
                  <p className="text-gray-300 leading-relaxed">
                    {feature.desc}
                  </p>
                </div>

                {/* Glowing effect on hover */}
                <div className={`absolute -bottom-24 -right-24 w-48 h-48 bg-${feature.color}-500/30 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-32 w-full bg-gradient-to-b from-black via-gray-900/30 to-black relative overflow-hidden">
        {/* Animated background patterns */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full" style={{
            backgroundImage: 'radial-gradient(circle, #10b981 1px, transparent 1px)',
            backgroundSize: '50px 50px'
          }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-extrabold mb-6">
              <span className="bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Your Journey Starts Here
              </span>
            </h2>
            <p className="text-lg text-gray-300 max-w-3xl mx-auto font-light">
              Four simple steps to revolutionize your agricultural trading experience
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { num: 1, title: "Join Platform", desc: "Create your account in minutes with instant verification", icon: "👋", color: "green" },
              { num: 2, title: "Connect & Trade", desc: "Browse listings or post your products with smart matching", icon: "🔗", color: "orange" },
              { num: 3, title: "Negotiate Smart", desc: "Chat directly, negotiate prices, and finalize deals", icon: "💬", color: "blue" },
              { num: 4, title: "Secure Payment", desc: "Complete transactions with our escrow protection system", icon: "💰", color: "purple" }
            ].map((step, index) => (
              <div key={index} className="group text-center">
                <div className="relative mb-8">
                  {/* Glassy step card */}
                  <div className={`backdrop-blur-xl bg-gradient-to-br from-${step.color}-500/20 to-${step.color}-600/20 w-32 h-32 rounded-3xl flex items-center justify-center mx-auto mb-6 transform group-hover:rotate-6 transition-all duration-300 shadow-2xl border border-white/10 group-hover:scale-110`}>
                    <span className="text-4xl">{step.icon}</span>
                  </div>
                  
                  {/* Step number badge */}
                  <div className={`absolute -top-3 -right-3 backdrop-blur-xl bg-${step.color}-500/80 border-2 border-white/20 w-10 h-10 rounded-full flex items-center justify-center shadow-lg`}>
                    <span className="text-lg font-extrabold text-white">{step.num}</span>
                  </div>
                  
                  {/* Connection arrow */}
                  {index < 3 && (
                    <div className="absolute top-1/2 -right-8 transform -translate-y-1/2 hidden lg:block">
                      <div className={`w-16 h-0.5 bg-gradient-to-r from-${step.color}-500/50 to-transparent`}></div>
                      <div className={`absolute right-0 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-${step.color}-500 rounded-full`}></div>
                    </div>
                  )}
                </div>
                
                <h3 className={`text-xl font-bold mb-4 text-white group-hover:text-${step.color}-400 transition-colors`}>
                  {step.title}
                </h3>
                <p className="text-gray-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mt-20">
            <Link
              href="/register"
              className="inline-block backdrop-blur-xl bg-gradient-to-r from-green-500/80 to-green-600/80 text-white px-16 py-6 rounded-2xl font-bold text-2xl hover:from-green-600/90 hover:to-green-700/90 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-green-500/50 border border-green-400/30"
            >
              Get Started Now - It's Free! 🚀
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section with Collapsible Items */}
      <section className="py-32 w-full relative">
        <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900/50 to-black"></div>
        
        {/* Glowing orbs */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1.5s'}}></div>
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-extrabold mb-6">
              <span className="bg-gradient-to-r from-green-400 via-orange-400 to-pink-400 bg-clip-text text-transparent">
                Frequently Asked Questions
              </span>
            </h2>
            <p className="text-lg text-gray-300 max-w-3xl mx-auto font-light">
              Everything you need to know about BharatAgro
            </p>
          </div>

          {/* FAQ Tabs */}
          <div className="flex justify-center mb-12">
            <div className="backdrop-blur-xl bg-white/5 rounded-2xl p-2 flex gap-2 border border-white/10">
              <button
                onClick={() => setActiveTab('farmers')}
                className={`px-8 py-4 rounded-xl font-bold transition-all duration-300 ${
                  activeTab === 'farmers'
                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white '
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                🌾 For Farmers
              </button>
              <button
                onClick={() => setActiveTab('buyers')}
                className={`px-8 py-4 rounded-xl font-bold transition-all duration-300 ${
                  activeTab === 'buyers'
                    ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white '
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                🛒 For Buyers
              </button>
            </div>
          </div>

          {/* FAQ Items - Collapsible */}
          <div className="space-y-4">
            {(activeTab === 'farmers' ? [
              {
                q: "How do I list my produce and get maximum visibility?",
                a: "Our AI-powered listing optimization suggests the best titles, descriptions, and pricing. Upload high-quality photos, add detailed specifications, and use our seasonal trending tools to maximize visibility. Premium listings get 3x more views and direct access to bulk buyers!"
              },
              {
                q: "What makes BharatAgro better than traditional mandis?",
                a: "Get 20-30% higher prices by eliminating middlemen, access nationwide buyers 24/7, receive instant payments, and get real-time market insights. No commission fees, no transportation hassles, and complete price transparency with direct negotiations."
              },
              {
                q: "How quickly will I get paid after selling?",
                a: "Payments are processed within 24 hours of buyer confirmation through our secure escrow system. Choose instant UPI transfers, direct bank deposits, or digital wallets. No hidden charges, no delayed payments ever!"
              },
              {
                q: "Do you provide logistics and transportation support?",
                a: "Yes! We partner with reliable transport services offering competitive rates, real-time tracking, and specialized agricultural handling. Get instant quotes, schedule pickups, and ensure safe delivery with our comprehensive quality guarantee and insurance."
              },
              {
                q: "How do you ensure I get fair prices for my produce?",
                a: "Our platform shows real-time market prices, seasonal trends, demand forecasts, and price predictions using AI. You set your prices based on live data, negotiate directly with buyers, and access premium buyers willing to pay more for quality produce."
              },
              {
                q: "What if there's a dispute with the buyer?",
                a: "Our dedicated dispute resolution team provides 24/7 mediation services, quality verification, and fair settlement options. We offer comprehensive seller protection, quality certification services, and insurance options for complete peace of mind."
              }
            ] : [
              {
                q: "How do I find the best quality products at competitive prices?",
                a: "Use our advanced filters for quality grades, organic certifications, location, and price ranges. View detailed supplier profiles with ratings, reviews, and product photos. Access real-time price comparisons, seasonal availability insights, and AI-powered recommendations."
              },
              {
                q: "Can I negotiate prices and request custom quantities?",
                a: "Absolutely! Contact suppliers directly through our secure messaging system to negotiate prices, discuss bulk discounts, and arrange custom packaging. Most suppliers offer flexible terms, volume discounts, and special rates for regular buyers."
              },
              {
                q: "How do you guarantee product quality and authenticity?",
                a: "All suppliers undergo strict KYC verification, products undergo quality checks, and we provide independent lab testing services. Check comprehensive supplier ratings, read verified buyer reviews, and access quality certificates before purchasing."
              },
              {
                q: "What payment protection and delivery options are available?",
                a: "Secure escrow payments release funds only after quality confirmation. Choose from multiple delivery options including express shipping, temperature-controlled transport, scheduled deliveries, and real-time tracking. We offer insurance and money-back guarantees."
              },
              {
                q: "How quickly can I get products delivered to my location?",
                a: "Delivery times vary by location and product type, but we offer express delivery options, real-time GPS tracking, and guaranteed delivery dates. Local suppliers often deliver within 24-48 hours, with premium same-day options available in major cities."
              },
              {
                q: "Do you offer credit terms or financing options for bulk purchases?",
                a: "Yes! Verified buyers can access flexible credit lines, extended payment terms (30-90 days), and bulk purchase financing. We also offer trade credit insurance, working capital solutions, early payment discounts, and loyalty rewards for regular buyers."
              }
            ]).map((faq, index) => (
              <div 
                key={index}
                className="backdrop-blur-xl bg-white/5 rounded-2xl border border-white/10 overflow-hidden hover:border-green-400/30 transition-all duration-300"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full px-8 py-6 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                >
                  <h4 className="text-lg font-bold text-white pr-4">{faq.q}</h4>
                  {openFaq === index ? (
                    <ChevronUp className="w-6 h-6 text-green-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-6 h-6 text-gray-400 flex-shrink-0" />
                  )}
                </button>
                
                <div
                  className={`transition-all duration-300 overflow-hidden ${
                    openFaq === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="px-8 pb-6 text-gray-300 leading-relaxed border-t border-white/5 pt-6">
                    {faq.a}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* CTA Box */}
          <div className="mt-16 backdrop-blur-xl bg-gradient-to-r from-white/5 via-white/10 to-white/5 rounded-3xl p-10 border border-white/10">
            <h3 className="text-3xl font-bold text-white mb-4 text-center">Still have questions?</h3>
            <p className="text-gray-300 mb-8 max-w-2xl mx-auto text-center text-lg">
              Our expert support team is available 24/7 to help you get started and answer any specific questions about our platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="backdrop-blur-xl bg-gradient-to-r from-green-500/80 to-green-600/80 text-white px-8 py-4 rounded-xl font-bold hover:from-green-600/90 hover:to-green-700/90 transition-all duration-300 transform hover:scale-105 border border-green-400/30">
                📞 Contact Support
              </button>
              <button className="backdrop-blur-xl bg-white/10 border-2 border-orange-400/50 text-orange-300 px-8 py-4 rounded-xl font-bold hover:bg-orange-500/80 hover:text-white hover:border-orange-500 transition-all duration-300 transform hover:scale-105">
                📅 Schedule Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 w-full relative overflow-hidden">
        <div className="absolute inset-0 bg-black"></div>
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}></div>
        </div>
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-6">
            Ready to Transform Your Agricultural Business?
          </h2>
          <p className="text-lg text-green-50 mb-10 max-w-3xl mx-auto font-light">
            Join thousands of farmers and buyers who are already revolutionizing their agricultural trading experience
          </p>
          <Link
            href="/register"
            className="inline-block bg-white text-green-700 px-16 py-6 rounded-2xl font-extrabold text-2xl hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl shadow-xl"
          >
            Get Started Today - It's Completely Free! 🎯
          </Link>
        </div>
      </section>
    </main>
  );
}
