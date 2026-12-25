from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.models import Sale, Inventory, Medicine

def calculate_moving_average_demand(
    db: Session,
    pharmacy_id: int,
    medicine_id: int,
    days: int = 30
) -> Dict[str, Any]:
    """
    Demand Forecasting using Historical Sales Data (Moving Average Model).
    Predicted Demand = Sum of Recent Sales / Number of Recent Periods
    """
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(days=days)
    disclaimer = "Demand prediction based on historical sales moving average. Prototype demonstration."

    sales = (
        db.query(Sale)
        .filter(
            Sale.pharmacy_id == pharmacy_id,
            Sale.medicine_id == medicine_id,
            Sale.sale_date >= cutoff
        )
        .order_by(Sale.sale_date.asc())
        .all()
    )

    window_end = now
    if not sales:
        # If no sales fall within the last `days`, use the latest recorded `days`-day window
        latest_sale = (
            db.query(Sale)
            .filter(
                Sale.pharmacy_id == pharmacy_id,
                Sale.medicine_id == medicine_id
            )
            .order_by(Sale.sale_date.desc())
            .first()
        )
        if latest_sale and latest_sale.sale_date:
            window_end = latest_sale.sale_date if latest_sale.sale_date.tzinfo else latest_sale.sale_date.replace(tzinfo=timezone.utc)
            hist_cutoff = window_end - timedelta(days=days)
            sales = (
                db.query(Sale)
                .filter(
                    Sale.pharmacy_id == pharmacy_id,
                    Sale.medicine_id == medicine_id,
                    Sale.sale_date >= hist_cutoff
                )
                .order_by(Sale.sale_date.asc())
                .all()
            )
            disclaimer = "Demand prediction based on most recent available historical sales window. Prototype demonstration."

    history_map = {}
    # Pre-populate all days with 0 so the chart has a continuous timeline
    for d in range(days):
        day_date = (window_end - timedelta(days=days - 1 - d)).strftime("%Y-%m-%d")
        history_map[day_date] = 0

    for s in sales:
        date_str = s.sale_date.strftime("%Y-%m-%d")
        if date_str in history_map:
            history_map[date_str] += s.quantity

    historical_data = [{"date": k, "units_sold": v} for k, v in history_map.items()]
    total_sold = sum(item["units_sold"] for item in historical_data)

    # Moving average
    predicted_daily_demand = round(total_sold / float(days), 2) if days > 0 else 0.0

    # Add moving average trend points
    for item in historical_data:
        item["predicted_trend"] = predicted_daily_demand

    inv = (
        db.query(Inventory)
        .filter(
            Inventory.pharmacy_id == pharmacy_id,
            Inventory.medicine_id == medicine_id
        )
        .first()
    )

    medicine = db.query(Medicine).filter(Medicine.id == medicine_id).first()

    total_stock = inv.total_stock if inv else 0
    reserved_stock = inv.reserved_stock if inv else 0
    available_stock = max(0, total_stock - reserved_stock)
    unit = inv.unit if inv else (medicine.default_unit if medicine else "Strips")

    return {
        "medicine_id": medicine_id,
        "medicine_name": medicine.name if medicine else "Unknown",
        "strength": medicine.strength if medicine else "",
        "form": medicine.form if medicine else "",
        "unit": unit,
        "current_stock": total_stock,
        "reserved_stock": reserved_stock,
        "available_stock": available_stock,
        "predicted_daily_demand": predicted_daily_demand,
        "historical_sales_days": days,
        "historical_data": historical_data,
        "model_name": "Moving Average (Demand Forecasting)",
        "disclaimer": disclaimer
    }

def calculate_stock_coverage(
    db: Session,
    pharmacy_id: int,
    medicine_id: int,
    days: int = 30
) -> Dict[str, Any]:
    """
    Stock Coverage Days = Available Stock / Predicted Daily Demand
    Healthy: > 14 days
    Moderate: 7 to 14 days
    Low: < 7 days
    """
    demand_info = calculate_moving_average_demand(db, pharmacy_id, medicine_id, days)
    available = demand_info["available_stock"]
    daily_demand = demand_info["predicted_daily_demand"]

    if daily_demand <= 0:
        coverage_days = 999.0
        status = "Healthy"
    else:
        coverage_days = round(available / daily_demand, 1)
        if coverage_days > 14:
            status = "Healthy"
        elif coverage_days >= 7:
            status = "Moderate"
        else:
            status = "Low"

    return {
        "medicine_id": medicine_id,
        "medicine_name": demand_info["medicine_name"],
        "available_stock": available,
        "predicted_daily_demand": daily_demand,
        "coverage_days": coverage_days,
        "coverage_status": status
    }

def calculate_reorder_point(
    db: Session,
    pharmacy_id: int,
    medicine_id: int,
    supplier_lead_time_days: int = 3,
    safety_stock: int = 20
) -> Dict[str, Any]:
    """
    Reorder Point (ROP) = (Predicted Daily Demand * Supplier Lead Time) + Safety Stock
    Alert if Available Stock <= Reorder Point
    """
    demand_info = calculate_moving_average_demand(db, pharmacy_id, medicine_id, 30)
    daily_demand = demand_info["predicted_daily_demand"]
    available = demand_info["available_stock"]

    rop = round((daily_demand * supplier_lead_time_days) + safety_stock, 1)
    is_reorder_recommended = available <= rop

    if is_reorder_recommended:
        status_alert = "⚠ Reorder Recommended: Current inventory is approaching or below the estimated reorder point."
    else:
        status_alert = "✓ Stock Sufficient: Current inventory is comfortably above the reorder point."

    return {
        "medicine_id": medicine_id,
        "medicine_name": demand_info["medicine_name"],
        "predicted_daily_demand": daily_demand,
        "supplier_lead_time_days": supplier_lead_time_days,
        "safety_stock": safety_stock,
        "reorder_point": rop,
        "available_stock": available,
        "is_reorder_recommended": is_reorder_recommended,
        "status_alert": status_alert
    }
