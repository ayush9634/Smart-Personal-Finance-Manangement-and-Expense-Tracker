import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Camera, Plus, Trash2, Upload } from "lucide-react";
import api from "@/lib/api";
import { TransactionBlock } from "./TransactionBlock";
import { OCRService } from "@/services/OCRService";

interface Transaction {
  type: 'income' | 'expense';
  amount: number | string;
  category: string;
  description: string;
  date: string;
}

interface ExpenseFormProps {
  onSubmit: (transactions: Transaction[]) => void;
  onCancel: () => void;
  categories: string[];
  editingTransaction?: Transaction & { id?: string };
}

const ExpenseForm = ({ onSubmit, onCancel, categories, editingTransaction }: ExpenseFormProps) => {
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      type: editingTransaction?.type || 'expense',
      amount: editingTransaction?.amount || '',
      category: editingTransaction?.category || '',
      description: editingTransaction?.description || '',
      date: editingTransaction?.date || new Date().toISOString().split('T')[0]
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOCRProcessing, setIsOCRProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const addTransactionBlock = () => {
    setTransactions(prev => [
      ...prev,
      {
        type: 'expense',
        amount: '',
        category: '',
        date: new Date().toISOString().split('T')[0],
        description: ''
      }
    ]);
  };

  const updateTransaction = (index: number, field: keyof Transaction, value: string | number) => {
    setTransactions(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeTransaction = (index: number) => {
    if (transactions.length > 1) {
      setTransactions(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleOCRScan = async () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsOCRProcessing(true);
    try {
      const ocrData = await OCRService.processScan(file);
      
      if (!ocrData || !ocrData.transactions || ocrData.transactions.length === 0) {
        toast({
          title: "OCR Failed",
          description: "Could not extract details from receipt. Please enter manually.",
          variant: "destructive",
        });
        return;
      }

      if (ocrData.transactions.length === 1) {
        setTransactions(ocrData.transactions);
        toast({
          title: "Receipt Scanned",
          description: "Details filled from receipt scan. Please review before saving.",
        });
      } else {
        setTransactions(ocrData.transactions);
        toast({
          title: "Multiple Transactions Detected",
          description: "Multiple transactions detected. Please review before saving.",
        });
      }
    } catch (error: any) {
      console.error('OCR Error:', error);
      toast({
        title: "OCR Error", 
        description: error.message || "Failed to process receipt. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsOCRProcessing(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all transactions
    const validTransactions = transactions.filter(t => 
      t.amount && parseFloat(t.amount.toString()) > 0 && t.category && t.description
    );

    if (validTransactions.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields for at least one transaction.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      if (editingTransaction?.id) {
        // Single transaction update
        await api.put(`/transactions/${editingTransaction.id}`, validTransactions[0]);
        toast({
          title: "Success",
          description: "Transaction updated successfully",
        });
      } else {
        // Bulk transaction creation
        if (validTransactions.length === 1) {
          await api.post('/transactions', validTransactions[0]);
        } else {
          await api.post('/transactions/bulk', { transactions: validTransactions });
        }
        toast({
          title: "Success",
          description: `${validTransactions.length} transaction(s) added successfully`,
        });
      }
      onSubmit(validTransactions);
    } catch (error: any) {
      console.error('Transaction save error:', error);
      let errorMessage = "Failed to save transaction(s)";
      
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        errorMessage = "Backend server is not running. Please start your backend server at localhost:5000";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="max-h-[80vh] overflow-y-auto"
    >
      <Card className="card-elegant">
        <CardHeader>
          <CardTitle>
            {editingTransaction ? 'Edit Transaction' : 'Add New Transaction(s)'}
          </CardTitle>
          <CardDescription>
            {editingTransaction 
              ? 'Update your transaction details' 
              : 'Record your income or expense transactions manually or scan a receipt'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* OCR Scan Section */}
            {!editingTransaction && (
              <div className="flex flex-col sm:flex-row gap-4 p-4 bg-muted/50 rounded-lg border-2 border-dashed border-muted-foreground/25">
                <div className="flex-1">
                  <h3 className="font-medium text-sm mb-2">Quick Add from Receipt</h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    Upload a receipt or UPI screenshot to automatically extract transaction details
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleOCRScan}
                  disabled={isOCRProcessing}
                  className="flex items-center gap-2 h-fit"
                >
                  {isOCRProcessing ? (
                    <Upload className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                  {isOCRProcessing ? 'Processing...' : 'Scan Receipt'}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            )}

            {/* Transaction Blocks */}
            <div className="space-y-4">
              <AnimatePresence>
                {transactions.map((transaction, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <TransactionBlock
                      transaction={transaction}
                      index={index}
                      categories={categories}
                      showDelete={transactions.length > 1}
                      onUpdate={updateTransaction}
                      onDelete={removeTransaction}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Add Another Transaction */}
            {!editingTransaction && (
              <div className="flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={addTransactionBlock}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Another Transaction
                </Button>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end space-x-4 pt-4 border-t">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onCancel}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isLoading || isOCRProcessing}
                className="min-w-[120px]"
              >
                {isLoading ? 'Saving...' : editingTransaction ? 'Update Transaction' : `Save ${transactions.length} Transaction${transactions.length > 1 ? 's' : ''}`}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ExpenseForm;