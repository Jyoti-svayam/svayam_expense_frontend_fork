import { Component, OnInit } from '@angular/core';
import { BudgetService } from 'src/app/core/services/budget.service';
import { CategoryService } from 'src/app/core/services/category.service';

@Component({
  selector: 'app-admin-budget-update',
  templateUrl: './admin-budget-update.component.html',
  styleUrls: ['./admin-budget-update.component.css']
})
export class AdminBudgetUpdateComponent implements OnInit {

  categories: any[] = [];
  budgetInputs: { category_id: number; category_name: string; allocated_amount: number }[] = [];

  selectedMonth: number = new Date().getMonth() + 1;
  selectedYear: number = new Date().getFullYear();

  months = [
    { value: 1, label: 'January' }, { value: 2, label: 'February' },
    { value: 3, label: 'March' },   { value: 4, label: 'April' },
    { value: 5, label: 'May' },     { value: 6, label: 'June' },
    { value: 7, label: 'July' },    { value: 8, label: 'August' },
    { value: 9, label: 'September'},{ value: 10, label: 'October' },
    { value: 11, label: 'November'},{ value: 12, label: 'December' }
  ];

  years = [2025, 2026, 2027];

  successMessage: string = '';
  errorMessage: string = '';
  isLoading: boolean = false;
  isCopying: boolean = false;

  constructor(
    private budgetService: BudgetService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (res: any) => {
        this.categories = res.data;
        // Har category ke liye ek input field
        this.budgetInputs = this.categories.map(c => ({
          category_id: c.id,
          category_name: c.name,
          allocated_amount: 0
        }));
        // Load existing budget if any
        this.loadExistingBudget();
      },
      error: (err: any) => {
        this.errorMessage = 'Failed to load categories';
      }
    });
  }

  loadExistingBudget(): void {
    this.budgetService.getBudgetByPeriod(this.selectedMonth, this.selectedYear).subscribe({
      next: (res: any) => {
        // Agar pehle se budget set hai to fill karo
        res.budgets.forEach((b: any) => {
          const input = this.budgetInputs.find(i => i.category_id === b.category_id);
          if (input) {
            input.allocated_amount = parseFloat(b.allocated_amount);
          }
        });
      },
      error: () => {
        // No budget set yet — inputs stay 0
      }
    });
  }

  onMonthYearChange(): void {
    // Reset inputs
    this.budgetInputs.forEach(i => i.allocated_amount = 0);
    this.loadExistingBudget();
  }

  saveBudgets(): void {
    this.isLoading = true;
    this.successMessage = '';
    this.errorMessage = '';

    const budgets = this.budgetInputs.map(i => ({
      category_id: i.category_id,
      allocated_amount: i.allocated_amount
    }));

    this.budgetService.setCategoryBudgets(budgets, this.selectedMonth, this.selectedYear).subscribe({
      next: (res: any) => {
        this.successMessage = res.message;
        this.isLoading = false;
      },
      error: (err: any) => {
        this.errorMessage = err.error?.message || 'Something went wrong';
        this.isLoading = false;
      }
    });
  }

  copyToNextMonth(): void {
    this.isCopying = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.budgetService.copyBudgetToNextMonth().subscribe({
      next: (res: any) => {
        this.successMessage = res.message;
        this.isCopying = false;
      },
      error: (err: any) => {
        this.errorMessage = err.error?.message || 'Something went wrong';
        this.isCopying = false;
      }
    });
  }
}