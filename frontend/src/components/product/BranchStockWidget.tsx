import React from 'react';
import { Store, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { IInventoryItem, IBranch } from '../../types';

interface BranchStockWidgetProps {
  branches: IBranch[];
  inventory: IInventoryItem[];
  selectedColor: string;
  selectedSize: string;
  onSelectBranch?: (branchId: string, branchName: string) => void;
  selectedBranchId?: string;
}

export const BranchStockWidget: React.FC<BranchStockWidgetProps> = ({
  branches,
  inventory,
  selectedColor,
  selectedSize,
  onSelectBranch,
  selectedBranchId,
}) => {
  return (
    <div className="border border-[#EFE2C8] rounded-sm p-4 bg-[#FFFBF2] space-y-3">
      <div className="flex items-center space-x-2 text-xs uppercase tracking-luxury font-bold text-dark border-b border-[#EFE2C8] pb-2">
        <Store className="w-4 h-4 text-gold" />
        <span>Branch Availability & Pickup</span>
      </div>

      <div className="space-y-2.5">
        {branches.map((branch) => {
          // Find inventory for this branch, color, and size
          const invMatch = inventory.find(
            (item) => {
              const bId = typeof item.branchId === 'object' ? (item.branchId as any)._id : item.branchId;
              return (
                bId === branch._id &&
                item.color.toLowerCase() === selectedColor.toLowerCase() &&
                item.size.toLowerCase() === selectedSize.toLowerCase()
              );
            }
          );

          const available = invMatch ? Math.max(0, invMatch.stock - invMatch.reservedStock) : 0;
          const isSelected = selectedBranchId === branch._id;

          return (
            <div
              key={branch._id}
              onClick={() => onSelectBranch && available > 0 && onSelectBranch(branch._id, branch.name)}
              className={`p-3 rounded-sm border transition flex items-center justify-between ${
                available > 0 ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'
              } ${
                isSelected
                  ? 'border-gold bg-[#FFEFD2] ring-1 ring-gold'
                  : 'border-[#EFE2C8] bg-[#FFF8EA] hover:border-gold hover:bg-[#FFEFD2]/50'
              }`}
            >
              <div>
                <div className="text-xs font-semibold text-dark flex items-center space-x-1.5">
                  <span>{branch.name}</span>
                  {isSelected && (
                    <span className="text-[10px] bg-gold text-white px-1.5 py-0.2 rounded-xs uppercase tracking-wider font-bold">
                      Selected
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-subtle mt-0.5">{branch.address}</div>
                <div className="text-[10px] text-subtle/80 mt-0.5">Hours: {branch.workingHours}</div>
              </div>

              <div className="text-right flex flex-col items-end pl-3">
                {available > 5 ? (
                  <span className="inline-flex items-center text-xs font-semibold text-emerald-600 space-x-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>In Stock ({available})</span>
                  </span>
                ) : available > 0 ? (
                  <span className="inline-flex items-center text-xs font-semibold text-amber-600 space-x-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Only {available} left</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center text-xs font-medium text-subtle space-x-1">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Out of Stock</span>
                  </span>
                )}
                <span className="text-[10px] text-subtle mt-0.5">Ready for pickup</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
