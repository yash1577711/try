import React from "react";
import { Link } from "wouter";
import GuidePageLayout from "../../components/help/GuidePageLayout";

// --- INLINE ICONS ---
const Icon: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => <div className={className}>{children}</div>;
const Info: React.FC<{className?: string}> = ({className}) => <Icon className={className}><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg></Icon>;
// --- END INLINE ICONS ---

export default function DepositGuide() {
  return (
    <GuidePageLayout
      title="Understanding Deposits"
      description="Learn how deposits work to secure appointments, protect against no-shows, and vary depending on your professional plan."
    >
      <p>Deposits are an important tool on TressMee to ensure that appointments are secured for both clients and professionals. The deposit requirements differ based on whether a professional is on the Free or Pro plan.</p>
      
      <h2 id="free-plan">For Free Plan Professionals</h2>
      <p>When a client books a service with a professional on the Free Plan and chooses to pay in-person (cash or Interac), TressMee collects a deposit online at the time of booking. This deposit serves two main purposes:</p>
      <ul>
          <li>It secures the appointment slot for the client.</li>
          <li>It covers TressMee's 15% platform commission, as we cannot collect it from an in-person payment.</li>
      </ul>

      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 my-6 rounded-r-lg">
        <div className="flex">
            <div className="flex-shrink-0">
                <Info className="h-5 w-5 text-blue-500" />
            </div>
            <div className="ml-3">
              <h3 className="font-semibold text-blue-800">Example Calculation (Free Plan):</h3>
              <div className="space-y-1 text-sm text-blue-700 mt-2">
                <div className="flex justify-between"><span>Service Price:</span><span className="font-medium">$100.00</span></div>
                <div className="flex justify-between"><span>Deposit Paid Online (15%):</span><span className="font-medium text-pink-600">-$15.00</span></div>
                <div className="flex justify-between border-t border-blue-200 mt-1 pt-1"><span>Remaining Balance (Paid in-person):</span><span className="font-bold">$85.00</span></div>
              </div>
            </div>
        </div>
      </div>
      <p>If the client pays online with a credit card, the full amount is charged, and no separate deposit is needed. TressMee will deduct its commission before paying out the professional.</p>

      <h2 id="pro-plan">For Pro Plan Professionals</h2>
      <p>Professionals on the Pro Plan benefit from a 0% commission rate. Because of this, TressMee does not need to collect a deposit to cover platform fees.</p>
      <ul>
          <li><strong>No Deposit Required:</strong> For most bookings, clients are not charged a deposit.</li>
          <li><strong>Card on File for Security:</strong> To protect against no-shows and last-minute cancellations, TressMee securely saves the client's card details. No charge is made unless the <Link to="/help/cancellation-policy">cancellation policy</Link> is violated.</li>
          <li><strong>Travel Fees:</strong> For at-home services, any applicable travel fees are paid directly to the professional at the time of the appointment.</li>
      </ul>
      
      <h2 id="cancellations">Deposits and Cancellations</h2>
      <p>Deposits are generally non-refundable if a client cancels less than 24 hours before the appointment or fails to show up. This policy helps protect the professional's time and potential lost income. For more details, please review our full <Link to="/help/cancellation-policy">Cancellation Policy</Link>.</p>
    </GuidePageLayout>
  );
}