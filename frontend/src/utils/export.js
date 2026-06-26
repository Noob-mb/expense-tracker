import { format, parseISO } from 'date-fns';

const fmt = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

// ─── CSV EXPORT ───────────────────────────────────────────────
export const exportToCSV = (transactions, filename = 'transactions') => {
  const headers = ['Date', 'Title', 'Type', 'Category', 'Amount (₹)', 'Notes'];

  const rows = transactions.map(t => [
    format(parseISO(t.date), 'dd MMM yyyy'),
    `"${t.title.replace(/"/g, '""')}"`,
    t.type.charAt(0).toUpperCase() + t.type.slice(1),
    t.category_name || '—',
    t.type === 'income' ? `+${t.amount}` : `-${t.amount}`,
    `"${(t.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

// ─── PDF EXPORT ───────────────────────────────────────────────
export const exportToPDF = (transactions, summary, month, year) => {
  const monthName = new Date(year, month - 1).toLocaleString('default', { month: 'long' });
  const totalIncome = parseFloat(summary?.total_income || 0);
  const totalExpense = parseFloat(summary?.total_expense || 0);
  const netBalance = parseFloat(summary?.net_balance || 0);

  const rows = transactions.map(t => `
    <tr>
      <td>${format(parseISO(t.date), 'dd MMM yyyy')}</td>
      <td>${t.title}</td>
      <td><span class="chip ${t.type}">${t.type}</span></td>
      <td>${t.category_name || '—'}</td>
      <td class="amount ${t.type}">${t.type === 'income' ? '+' : '-'}${fmt(t.amount)}</td>
    </tr>
  `).join('');

  const breakdown = (summary?.category_breakdown || []).map(c => `
    <tr>
      <td><span class="dot" style="background:${c.color}"></span>${c.name}</td>
      <td>${fmt(c.total)}</td>
      <td>${((c.total / totalExpense) * 100).toFixed(1)}%</td>
    </tr>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Fintrak Report — ${monthName} ${year}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; background: #fff; font-size: 13px; }
        .page { max-width: 800px; margin: 0 auto; padding: 40px 32px; }

        /* Header */
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; padding-bottom: 20px; border-bottom: 2px solid #10B981; }
        .brand { font-size: 22px; font-weight: 800; color: #0f172a; }
        .brand span { color: #10B981; }
        .report-meta { text-align: right; color: #64748b; font-size: 12px; line-height: 1.8; }

        /* Summary cards */
        .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 32px; }
        .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; text-align: center; }
        .card .label { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px; }
        .card .value { font-size: 20px; font-weight: 700; }
        .card.income .value { color: #10B981; }
        .card.expense .value { color: #F59E0B; }
        .card.balance .value { color: ${netBalance >= 0 ? '#10B981' : '#EF4444'}; }

        /* Section */
        .section-title { font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0; }

        /* Tables */
        table { width: 100%; border-collapse: collapse; margin-bottom: 32px; }
        th { text-align: left; padding: 9px 10px; font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.04em; background: #f1f5f9; }
        td { padding: 9px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
        tr:last-child td { border-bottom: none; }

        .chip { display: inline-block; padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 600; text-transform: capitalize; }
        .chip.income { background: #d1fae5; color: #065f46; }
        .chip.expense { background: #fef3c7; color: #92400e; }

        .amount { font-weight: 600; text-align: right; }
        .amount.income { color: #10B981; }
        .amount.expense { color: #F59E0B; }

        .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 8px; vertical-align: middle; }

        /* Footer */
        .footer { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; }

        @media print {
          .page { padding: 20px; }
        }
      </style>
    </head>
    <body>
      <div class="page">
        <div class="header">
          <div>
            <div class="brand">Fin<span>trak</span></div>
            <div style="color:#64748b;font-size:12px;margin-top:4px;">Expense Tracker Report</div>
          </div>
          <div class="report-meta">
            <div><strong>${monthName} ${year}</strong></div>
            <div>Generated: ${format(new Date(), 'dd MMM yyyy, hh:mm a')}</div>
            <div>${transactions.length} transactions</div>
          </div>
        </div>

        <div class="summary">
          <div class="card income">
            <div class="label">Total Income</div>
            <div class="value">${fmt(totalIncome)}</div>
          </div>
          <div class="card expense">
            <div class="label">Total Expenses</div>
            <div class="value">${fmt(totalExpense)}</div>
          </div>
          <div class="card balance">
            <div class="label">Net Balance</div>
            <div class="value">${fmt(netBalance)}</div>
          </div>
        </div>

        ${breakdown ? `
        <div class="section-title">Spending by Category</div>
        <table>
          <thead><tr><th>Category</th><th>Amount</th><th>% of Expenses</th></tr></thead>
          <tbody>${breakdown}</tbody>
        </table>
        ` : ''}

        <div class="section-title">All Transactions</div>
        <table>
          <thead>
            <tr>
              <th>Date</th><th>Title</th><th>Type</th><th>Category</th><th style="text-align:right">Amount</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>

        <div class="footer">Generated by Fintrak Expense Tracker • ${format(new Date(), 'dd MMM yyyy')}</div>
      </div>
    </body>
    </html>
  `;

  const win = window.open('', '_blank');
  win.document.write(html);
  win.document.close();
  // Give styles time to render before triggering print
  setTimeout(() => { win.print(); }, 400);
};
