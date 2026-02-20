import React from "react";
import { Link } from "wouter";
import GuidePageLayout from "../../components/help/GuidePageLayout";
import { useLanguage } from '@/contexts/LanguageContext';

export default function PlatformFeesGuide() {
  const { t } = useLanguage();
  
  const comparisonData = [
    { feature: t('helpCenter.guides.platformFees.tableMonthlySubscription'), freemium: t('helpCenter.guides.platformFees.tableFree'), pro: "$15.99 CAD" },
    { feature: t('helpCenter.guides.platformFees.tableCommissionRate'), freemium: "15%", pro: "0%" },
    { feature: t('helpCenter.guides.platformFees.tableStripeProcessing'), freemium: "2.9% + 30¢", pro: "2.9% + 30¢" },
    { feature: t('helpCenter.guides.platformFees.tableAnalyticsDashboard'), freemium: t('helpCenter.guides.platformFees.tableBasic'), pro: t('helpCenter.guides.platformFees.tableAdvanced') },
    { feature: t('helpCenter.guides.platformFees.tableCustomerSupport'), freemium: t('helpCenter.guides.platformFees.tableStandard'), pro: t('helpCenter.guides.platformFees.tablePriority') }
  ];

  return (
    <GuidePageLayout
      title={t('helpCenter.guides.platformFees.title')}
      description={t('helpCenter.guides.platformFees.description')}
    >
      <p>{t('helpCenter.guides.platformFees.intro')}</p>
      
      <h2 id="plan-comparison">{t('helpCenter.guides.platformFees.planComparisonTitle')}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="font-semibold text-gray-800 p-3">{t('helpCenter.guides.platformFees.tableFeature')}</th>
              <th className="font-semibold text-gray-800 p-3 text-center">{t('helpCenter.guides.platformFees.tableFreePlan')}</th>
              <th className="font-semibold text-purple-700 bg-purple-50 p-3 text-center rounded-t-lg">{t('helpCenter.guides.platformFees.tableProPlan')}</th>
            </tr>
          </thead>
          <tbody>
            {comparisonData.map((row, index) => (
              <tr key={index} className="border-b last:border-b-0">
                <td className="p-3 font-medium text-gray-700">{row.feature}</td>
                <td className="p-3 text-center text-gray-600">{row.freemium}</td>
                <td className="p-3 text-center text-purple-700 font-semibold bg-purple-50">{row.pro}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="commission">{t('helpCenter.guides.platformFees.commissionTitle')}</h2>
      <ul>
        <li><strong>{t('helpCenter.guides.platformFees.tableFreePlan')}:</strong> {t('helpCenter.guides.platformFees.commissionFreePlan')}</li>
        <li><strong>{t('helpCenter.guides.platformFees.tableProPlan')}:</strong> {t('helpCenter.guides.platformFees.commissionProPlan')}</li>
      </ul>
      <p>{t('helpCenter.guides.platformFees.commissionNote')}</p>

      <h2 id="payment-processing">{t('helpCenter.guides.platformFees.paymentProcessingTitle')}</h2>
      <p>{t('helpCenter.guides.platformFees.paymentProcessingIntro')}</p>
      <ul>
          <li><strong>{t('helpCenter.guides.platformFees.paymentProcessingStripeFee')}</strong></li>
          <li>{t('helpCenter.guides.platformFees.paymentProcessingNote')}</li>
      </ul>

      <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-bold text-blue-800 text-lg">{t('helpCenter.guides.platformFees.exampleTitle')}</h3>
        <div className="grid md:grid-cols-2 gap-6 mt-4">
            <div>
              <h4 className="font-semibold text-blue-800 mb-2">{t('helpCenter.guides.platformFees.exampleFreePlanTitle')}</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>{t('helpCenter.guides.platformFees.exampleServicePayment')}: $100.00</li>
                <li>{t('helpCenter.guides.platformFees.exampleStripeFee')}: -$3.20</li>
                <li>{t('helpCenter.guides.platformFees.exampleTressMeeCommission')} (-15%): -$15.00</li>
                <li className="font-bold border-t border-blue-200 pt-1 mt-1">{t('helpCenter.guides.platformFees.exampleYourEarnings')}: $81.80</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-blue-800 mb-2">{t('helpCenter.guides.platformFees.exampleProPlanTitle')}</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>{t('helpCenter.guides.platformFees.exampleServicePayment')}: $100.00</li>
                <li>{t('helpCenter.guides.platformFees.exampleStripeFee')}: -$3.20</li>
                <li>{t('helpCenter.guides.platformFees.exampleTressMeeCommission')}: $0.00</li>
                <li className="font-bold border-t border-blue-200 pt-1 mt-1">{t('helpCenter.guides.platformFees.exampleYourEarnings')}: $96.80</li>
              </ul>
            </div>
        </div>
      </div>
      
      <h2 id="payouts">{t('helpCenter.guides.platformFees.payoutsTitle')}</h2>
      <p>{t('helpCenter.guides.platformFees.payoutsText')}</p>
    </GuidePageLayout>
  );
}