import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, HelpCircle, MessageCircle, Mail, Phone, FileText, Search, ChevronRight } from "lucide-react";

export default function Support() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const faqItems = [
    {
      question: "Comment annuler ma réservation ?",
      answer: "Vous pouvez annuler votre réservation jusqu'à 24h avant le rendez-vous depuis la page 'Mes réservations'."
    },
    {
      question: "Comment contacter un professionnel ?",
      answer: "Utilisez le bouton 'Contacter' sur le profil du professionnel pour envoyer un message direct."
    },
    {
      question: "Quels moyens de paiement sont acceptés ?",
      answer: "Nous acceptons les cartes de crédit, débit et PayPal pour tous les paiements."
    },
    {
      question: "Comment laisser un avis ?",
      answer: "Après votre service, vous recevrez un lien pour laisser votre avis et noter votre expérience."
    }
  ];

  const supportOptions = [
    {
      title: "Chat en direct",
      description: "Assistance immédiate",
      icon: <MessageCircle className="w-5 h-5" />,
      action: () => alert("Chat en direct disponible avec TressMee Pro"),
      available: false
    },
    {
      title: "Email",
      description: "contact@tressmee.com",
      icon: <Mail className="w-5 h-5" />,
      action: () => window.open("mailto:contact@tressmee.com"),
      available: true
    },
    {
      title: "Téléphone",
      description: "1-800-TRESSMEE",
      icon: <Phone className="w-5 h-5" />,
      action: () => alert("Support téléphonique disponible avec TressMee Pro"),
      available: false
    },
    {
      title: "Centre d'aide",
      description: "Articles et guides",
      icon: <FileText className="w-5 h-5" />,
      action: () => setLocation("/help-center"),
      available: true
    }
  ];

  const filteredFaq = faqItems.filter(item =>
    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 py-4 flex items-center space-x-3">
          <button 
            onClick={() => setLocation("/client-dashboard")}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Support TressMee</h1>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg p-6 text-white text-center">
          <HelpCircle className="w-12 h-12 mx-auto mb-3" />
          <h2 className="text-xl font-semibold mb-2">Comment pouvons-nous vous aider ?</h2>
          <p className="text-pink-100">Notre équipe est là pour répondre à toutes vos questions</p>
        </div>

        {/* Search FAQ */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher dans la FAQ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Support Options */}
        <div className="grid grid-cols-2 gap-4">
          {supportOptions.map((option, index) => (
            <button
              key={index}
              onClick={option.action}
              className={`bg-white rounded-lg p-4 border border-gray-200 text-left hover:bg-gray-50 transition-colors ${
                !option.available ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-center space-x-2 mb-2">
                {option.icon}
                <span className="font-medium text-gray-900">{option.title}</span>
              </div>
              <p className="text-sm text-gray-600">{option.description}</p>
              {!option.available && (
                <span className="text-xs text-pink-600 mt-1 block">Pro uniquement</span>
              )}
            </button>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Questions fréquentes</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {filteredFaq.map((item, index) => (
              <details key={index} className="group">
                <summary className="p-4 cursor-pointer hover:bg-gray-50 flex justify-between items-center">
                  <span className="font-medium text-gray-900">{item.question}</span>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-open:rotate-90 transition-transform" />
                </summary>
                <div className="px-4 pb-4">
                  <p className="text-gray-600">{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
          {filteredFaq.length === 0 && (
            <div className="p-4 text-center text-gray-500">
              Aucun résultat trouvé pour "{searchQuery}"
            </div>
          )}
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Contactez-nous</h3>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sujet
              </label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-pink-500 focus:border-transparent">
                <option>Problème de réservation</option>
                <option>Question sur les paiements</option>
                <option>Problème technique</option>
                <option>Feedback général</option>
                <option>Autre</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message
              </label>
              <textarea
                rows={4}
                placeholder="Décrivez votre problème ou question..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>
            <button className="w-full bg-pink-600 text-white py-3 rounded-lg font-medium hover:bg-pink-700 transition-colors">
              Envoyer le message
            </button>
          </div>
        </div>

        {/* Pro Features */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4 text-white">
          <h3 className="font-semibold mb-2">Support prioritaire avec TressMee Pro</h3>
          <p className="text-sm text-blue-100 mb-3">
            • Chat en direct 24/7<br/>
            • Support téléphonique<br/>
            • Gestionnaire de compte dédié
          </p>
          <button className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-50 transition-colors">
            Découvrir Pro
          </button>
        </div>
      </div>
    </div>
  );
}