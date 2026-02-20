import { useState, useEffect, useRef, useMemo } from 'react';
import Fuse from 'fuse.js';
import { Input } from "@/components/ui/input";
import { allSearchableServices } from '../data/services.js'; // Note the .js extension
import { useLanguage } from '../contexts/LanguageContext';
import { translateServiceName, translateCategory, normalizeSearchTerm } from '../utils/serviceTranslations';

// Semantic keyword mapping for better search results
const semanticKeywords = {
    'eye': ['lash', 'eyelash', 'eyebrow', 'brow'],
    'eyes': ['lash', 'eyelash', 'eyebrow', 'brow'],
    'eyelash': ['eye', 'lash', 'eyebrow', 'brow'],
    'eyelashes': ['eye', 'lash', 'eyebrow', 'brow']
};

// Helper function to escape special regex characters
const escapeRegex = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// Helper component to highlight matched characters in search results
const HighlightedText = ({ text, highlight }) => {
    if (!highlight) return <span>{text}</span>;
    // Escape special regex characters in highlight term
    const escapedHighlight = escapeRegex(highlight);
    // Split text on highlight term, case-insensitive
    const parts = text.split(new RegExp(`(${escapedHighlight})`, 'gi'));
    return (
        <span>
            {parts.map((part, i) =>
                part.toLowerCase() === highlight.toLowerCase() ? (
                    <strong key={i} className="text-[#FF63E9] font-bold bg-pink-50 rounded-sm">{part}</strong>
                ) : (
                    part
                )
            )}
        </span>
    );
};

export const ServiceAutocomplete = ({ value, onChange, placeholder }) => {
    const { language, t } = useLanguage();
    const [inputValue, setInputValue] = useState(value);
    const [results, setResults] = useState([]);
    const [showResults, setShowResults] = useState(false);
    const fuseRef = useRef(null);
    const wrapperRef = useRef(null);

    // Create bilingual search index with both English and French names
    const bilingualServices = useMemo(() => {
        return allSearchableServices.map(service => ({
            ...service,
            nameEn: service.name, // Original English name
            nameFr: translateServiceName(service.name, 'fr'), // French translation
            categoryEn: service.category, // Original English category
            categoryFr: translateCategory(service.category, 'fr'), // French category
            // For display in current language
            displayName: translateServiceName(service.name, language),
            displayCategory: translateCategory(service.category, language),
            // For search - include both languages
            searchText: `${service.name} ${translateServiceName(service.name, 'fr')} ${service.category} ${translateCategory(service.category, 'fr')}`.toLowerCase()
        }));
    }, [language]);

    // Initialize Fuse.js with bilingual search data
    useEffect(() => {
        fuseRef.current = new Fuse(bilingualServices, {
            keys: [
                { name: 'nameEn', weight: 0.5 },
                { name: 'nameFr', weight: 0.5 },
                { name: 'categoryEn', weight: 0.2 },
                { name: 'categoryFr', weight: 0.2 },
                { name: 'searchText', weight: 0.3 }
            ],
            includeScore: true,
            threshold: 0.6, // Higher threshold for more flexible matching
            minMatchCharLength: 1,
            ignoreLocation: true, // Search anywhere in the string
            findAllMatches: true, // Find all matches, not just the first one
        });
    }, [bilingualServices]);

    // Handle clicks outside the component to close the results dropdown
    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowResults(false);
            }
        }
        
        function handleCloseAllDropdowns() {
            setShowResults(false);
        }
        
        document.addEventListener("mousedown", handleClickOutside);
        window.addEventListener("closeAllDropdowns", handleCloseAllDropdowns);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            window.removeEventListener("closeAllDropdowns", handleCloseAllDropdowns);
        };
    }, [wrapperRef]);
    
    const handleInputChange = (e) => {
        const query = e.target.value;
        setInputValue(query);
        
        // Normalize search term for backend (convert French to English if needed)
        const normalizedQuery = normalizeSearchTerm(query);
        onChange(normalizedQuery); // Send English name to parent for backend queries

        if (query.length > 1 && fuseRef.current) {
            // Get semantic keywords for the query
            const normalizedQueryLower = query.toLowerCase().trim();
            const semanticTerms = semanticKeywords[normalizedQueryLower] || [];
            
            // Create expanded search terms (search in both languages)
            const searchTerms = [query, ...semanticTerms];
            
            // Search with all terms and combine results
            let allResults = [];
            const seenResults = new Set();
            
            searchTerms.forEach((term, index) => {
                const termResults = fuseRef.current.search(term);
                termResults.forEach(result => {
                    // Use English name as unique key
                    const serviceKey = `${result.item.nameEn}-${result.item.categoryEn}`;
                    if (!seenResults.has(serviceKey)) {
                        seenResults.add(serviceKey);
                        // Mark if this result comes from semantic matching (not the original query)
                        const isSemanticMatch = index > 0;
                        allResults.push({
                            ...result,
                            isSemanticMatch
                        });
                    }
                });
            });
            
            // Sort by score (lower is better) and limit to top 10
            allResults.sort((a, b) => a.score - b.score);
            const finalResults = allResults.slice(0, 10);
            
            setResults(finalResults.map(result => ({
                ...result.item,
                // Use display name and category for current language
                name: result.item.displayName,
                category: result.item.displayCategory,
                // Keep English names for backend queries
                nameEn: result.item.nameEn,
                categoryEn: result.item.categoryEn,
                isSemanticMatch: result.isSemanticMatch
            })));
            setShowResults(true);
        } else {
            setResults([]);
            setShowResults(false);
        }
    };

    const handleResultClick = (service) => {
        // Display the translated name in the input
        const displayName = service.displayName || service.name;
        setInputValue(displayName);
        // Send English name to parent for backend queries
        const englishName = service.nameEn || service.name;
        onChange(englishName);
        setShowResults(false);
    };

    return (
        <div className="relative w-full" ref={wrapperRef}>
            <div className="relative">
                <Input
                    type="text"
                    placeholder={placeholder}
                    value={inputValue}
                    onChange={handleInputChange}
                    onFocus={(e) => {
                        e.currentTarget.style.borderColor = '#FF63E9';
                        e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255, 99, 233, 0.2)';
                        if (inputValue.length > 1 && results.length > 0) setShowResults(true);
                    }}
                    onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#E5E7EB';
                        e.currentTarget.style.boxShadow = 'none';
                    }}
                    className="w-full h-12 px-4 pr-4 bg-white border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 transition-all duration-200 hover:border-gray-300"
                />
            </div>

            {showResults && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl z-[999998] max-h-80 overflow-y-auto backdrop-blur-sm" style={{ zIndex: 999998 }}>
                    {results.length > 0 ? (
                        <ul className="py-2">
                            {results.map((service, index) => (
                                <li
                                    key={`${service.name}-${index}`}
                                    onClick={() => handleResultClick(service)}
                                    className="px-4 py-3 hover:bg-pink-50 cursor-pointer text-sm text-gray-800 transition-all duration-150 border-l-4 border-transparent hover:border-[#FF63E9]"
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-gray-900 flex items-center gap-2">
                                            <HighlightedText text={service.name} highlight={inputValue} />
                                            {service.isSemanticMatch && (
                                                <span className="px-2 py-0.5 bg-pink-100 text-pink-600 rounded-full text-xs font-medium">
                                                    {language === 'fr' ? 'Connexe' : 'Related'}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                            <span>{language === 'fr' ? 'dans' : 'in'}</span>
                                            <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs font-medium">
                                                <HighlightedText text={service.category} highlight={inputValue} />
                                            </span>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="p-6 text-center">
                            <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                </svg>
                            </div>
                            <p className="text-sm text-gray-500">
                                {t('common.noResults')} "{inputValue}"
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                                {language === 'fr' ? 'Essayez un autre service ou vérifiez votre orthographe' : 'Try a different service or check your spelling'}
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};