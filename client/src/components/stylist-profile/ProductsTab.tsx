// src/components/stylist-profile/ProductsTab.tsx

import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

// UI components needed for this tab
const Card: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <div className={`bg-white ${className}`}>{children}</div>;
const CardTitle: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => <h3 className={className}>{children}</h3>;
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'default' | 'outline'; size?: 'sm'; children: React.ReactNode; }
const Button: React.FC<ButtonProps> = ({ children, className, ...props }) => <button className={className} {...props}>{children}</button>;

interface ProductsTabProps {
    products: any[];
}

export default function ProductsTab({ products }: ProductsTabProps) {
    const { t } = useLanguage();
    if (!products || products.length === 0) {
        return <div className="text-center text-sm sm:text-base text-gray-600 py-8 sm:py-12 px-4">{t('stylistProfile.noProducts')}</div>
    }
    
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {products.map((product, index) => (
                 <Card key={product._id || index} className="shadow-lg rounded-xl p-4 sm:p-6 flex flex-col">
                    {product.image?.url && (
                        <img src={product.image?.url || '/beauty-salon.jpg'} alt={product.name} className="w-full h-32 sm:h-40 object-cover rounded-lg mb-3 sm:mb-4"/>
                    )}
                    <CardTitle className="text-lg sm:text-xl font-bold mb-2">{product.name}</CardTitle>
                    <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4 flex-grow">{product.description}</p>
                    <div className="flex justify-between items-center mt-3 sm:mt-4">
                        <span className="text-lg sm:text-xl font-bold" style={{ color: '#FF63E9' }}>{product.price} CAD</span>
                    </div>
                </Card>
            ))}
        </div>
    );
}