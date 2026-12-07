import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BarChart3, Binary, Search } from 'lucide-react';
import { SortingVisualizer } from '../components/visual-lab/SortingVisualizer';
import { SearchingVisualizer } from '../components/visual-lab/SearchingVisualizer';
import {
  DataStructureId,
  DataStructuresVisualizer,
} from '../components/visual-lab/DataStructuresVisualizer';
import { SortingAlgorithmId } from '../algorithms/sorting';
import { SearchingAlgorithmId } from '../algorithms/searching';

type LabTab = 'sorting' | 'searching' | 'ds';

export const VisualLabPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab') as LabTab | null;
  const algoParam = searchParams.get('algo');
  const dsParam = searchParams.get('ds') as DataStructureId | null;

  const [activeTab, setActiveTab] = useState<LabTab>(
    tabParam === 'searching' || tabParam === 'ds' ? tabParam : 'sorting'
  );

  useEffect(() => {
    if (tabParam === 'sorting' || tabParam === 'searching' || tabParam === 'ds') {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (tab: LabTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  return (
    <div className="space-y-6">
      <header className="arena-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">
            Visual Lab — Interactive Algorithm Workbench
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Step through sorting, searching, and core data structures with live state transitions and synchronized pseudocode.
          </p>
        </div>

        <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1 shrink-0">
          <button
            type="button"
            onClick={() => handleTabChange('sorting')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs sm:text-sm font-medium transition-colors ${
              activeTab === 'sorting'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Sorting
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('searching')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs sm:text-sm font-medium transition-colors ${
              activeTab === 'searching'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Search className="w-4 h-4" />
            Searching
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('ds')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs sm:text-sm font-medium transition-colors ${
              activeTab === 'ds'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Binary className="w-4 h-4" />
            Data Structures
          </button>
        </div>
      </header>

      {activeTab === 'sorting' && (
        <SortingVisualizer
          initialAlgorithm={(algoParam as SortingAlgorithmId) || 'bubble'}
        />
      )}
      {activeTab === 'searching' && (
        <SearchingVisualizer
          initialAlgorithm={(algoParam as SearchingAlgorithmId) || 'binary'}
        />
      )}
      {activeTab === 'ds' && (
        <DataStructuresVisualizer initialDS={dsParam || 'array'} />
      )}
    </div>
  );
};
