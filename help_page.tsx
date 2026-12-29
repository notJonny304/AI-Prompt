import React, { useState } from 'react';

// --- Types & Interfaces ---
interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

interface HelpCategory {
  id: string;
  title: string;
  description: string;
  icon: string;
}

// --- Mock Data ---
const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    description: 'Learn the basics of Lifepatch and set up your account.',
    icon: '🚀',
  },
  {
    id: 'account-billing',
    title: 'Account & Billing',
    description: 'Manage your subscriptions, payments, and profile settings.',
    icon: '💳',
  },
  {
    id: 'troubleshooting',
    title: 'Troubleshooting',
    description: 'Fix common technical issues and error messages.',
    icon: '🔧',
  },
  {
    id: 'security-privacy',
    title: 'Security & Privacy',
    description: 'Understand how Lifepatch protects your data and privacy.',
    icon: '🛡️',
  },
];

const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'faq-1',
    question: 'What is Lifepatch?',
    answer: 'Lifepatch is a comprehensive health and lifestyle tracking application designed to help you monitor wellness metrics and achieve your personal health goals seamlessly.',
  },
  {
    id: 'faq-2',
    question: 'How do I reset my password?',
    answer: 'Go to the Login page, click on "Forgot Password," and enter your registered email address. We will send you a secure link to reset your password.',
  },
  {
    id: 'faq-3',
    question: 'Can I sync Lifepatch with other wearable devices?',
    answer: 'Yes! Lifepatch supports integration with major health platforms, including Apple Health, Google Fit, and Garmin devices via the Settings menu.',
  },
];

// --- Main Component ---
export const LifepatchHelpPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const toggleFaq = (id: string) => {
    setOpenFaqId(openFaqId === id ? null : id);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log(`Searching Lifepatch help for: ${searchQuery}`);
    // Implement actual search routing or filtering logic here
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      {/* Hero Search Section */}
      <section className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white py-16 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">How can we help you today?</h1>
          <p className="text-teal-100 mb-8 text-lg">Search for articles, guides, and FAQs for Lifepatch</p>
          
          <form onSubmit={handleSearchSubmit} className="relative max-w-xl mx-auto">
            <input
              type="text"
              placeholder="Search help articles (e.g., sync device, billing)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-5 pr-12 py-4 rounded-full text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-400 shadow-md"
            />
            <button
              type="submit"
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-teal-600"
              aria-label="Search"
            >
              🔍
            </button>
          </form>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 py-12">
        {/* Help Categories Grid */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold mb-6 text-gray-900">Browse by Topic</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {HELP_CATEGORIES.map((category) => (
              <div
                key={category.id}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="text-3xl mb-4">{category.icon}</div>
                <h3 className="text-lg font-bold mb-2 text-gray-900">{category.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{category.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs Accordion */}
        <section className="max-w-3xl mx-auto mb-16">
          <h2 className="text-2xl font-semibold text-center mb-8 text-gray-900">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                  <button
                    onClick={() => toggleFaq(item.id)}
                    className="w-full flex justify-between items-center p-5 text-left font-medium text-gray-900 hover:bg-gray-50 transition-colors"
                  >
                    <span>{item.question}</span>
                    <span className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                      🔽
                    </span>
                  </button>
                  {isOpen && (
                    <div className="p-5 border-t border-gray-100 bg-gray-50 text-gray-600 leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Contact Support CTA */}
        <section className="bg-white rounded-2xl p-8 text-center border border-gray-100 shadow-sm max-w-2xl mx-auto">
          <h2 className="text-xl font-bold mb-2 text-gray-900">Still need help?</h2>
          <p className="text-gray-600 mb-6">Our Lifepatch support team is available 24/7 to assist you.</p>
          <button className="bg-teal-600 hover:bg-teal-700 text-white font-medium px-6 py-3 rounded-lg transition-colors">
            Contact Support
          </button>
        </section>
      </main>
    </div>
  );
};

export default LifepatchHelpPage;
