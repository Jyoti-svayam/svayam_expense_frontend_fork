import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';


@Injectable({
  providedIn: 'root'
})
export class BudgetService {

//private apiUrl = `${environment.apiUrl}/budget`;

private apiUrl = `${environment.apiBaseUrl}/budget`;
  constructor(private http: HttpClient) {}

  // Admin: Set category wise budget
  setCategoryBudgets(budgets: { category_id: number; allocated_amount: number }[], month: number, year: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/set`, { budgets, month, year });
  }

  // Get current month summary — spent + remaining
  getBudgetSummary(month?: number, year?: number): Observable<any> {
    let params = '';
    if (month && year) {
      params = `?month=${month}&year=${year}`;
    }
    return this.http.get(`${this.apiUrl}/summary${params}`);
  }

  // Admin: Copy current month budget to next month
  copyBudgetToNextMonth(): Observable<any> {
    return this.http.post(`${this.apiUrl}/copy-to-next`, {});
  }

  // Get budget by specific month & year
  getBudgetByPeriod(month: number, year: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/search?month=${month}&year=${year}`);
  }

  // Admin: Update single category budget
  updateCategoryBudget(id: number, amount: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/update/${id}`, { amount });
  }
}