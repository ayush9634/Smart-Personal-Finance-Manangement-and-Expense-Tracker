import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Trash2 } from "lucide-react";

interface Transaction {
  type: 'income' | 'expense';
  amount: number | string;
  category: string;
  description: string;
  date: string;
}

interface TransactionBlockProps {
  transaction: Transaction;
  index: number;
  categories: string[];
  showDelete: boolean;
  onUpdate: (index: number, field: keyof Transaction, value: string | number) => void;
  onDelete: (index: number) => void;
}

export const TransactionBlock = ({ 
  transaction, 
  index, 
  categories, 
  showDelete, 
  onUpdate, 
  onDelete 
}: TransactionBlockProps) => {
  return (
    <Card className="relative overflow-hidden border-2 hover:border-primary/20 transition-colors">
      <CardContent className="p-6">
        {/* Delete Button */}
        {showDelete && (
          <div className="absolute top-4 right-4">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onDelete(index)}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Transaction Number */}
        <div className="mb-4">
          <h3 className="text-sm font-medium text-muted-foreground">
            Transaction #{index + 1}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Transaction Type */}
          <div className="space-y-2">
            <Label>Transaction Type</Label>
            <Select 
              value={transaction.type} 
              onValueChange={(value: 'income' | 'expense') => onUpdate(index, 'type', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label>Amount ($)</Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={transaction.amount}
              onChange={(e) => onUpdate(index, 'amount', parseFloat(e.target.value) || '')}
              required
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Category</Label>
            <Select 
              value={transaction.category} 
              onValueChange={(value) => onUpdate(index, 'category', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label>Date</Label>
            <Input
              type="date"
              value={transaction.date}
              onChange={(e) => onUpdate(index, 'date', e.target.value)}
              required
            />
          </div>
        </div>

        {/* Description */}
        <div className="mt-4 space-y-2">
          <Label>Description</Label>
          <Textarea
            placeholder="Enter transaction description..."
            value={transaction.description}
            onChange={(e) => onUpdate(index, 'description', e.target.value)}
            rows={2}
            required
          />
        </div>

        {/* Visual indicator for transaction type */}
        <div className={`absolute left-0 top-0 w-1 h-full ${
          transaction.type === 'income' ? 'bg-green-500' : 'bg-red-500'
        }`} />
      </CardContent>
    </Card>
  );
};