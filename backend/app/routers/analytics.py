from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import (
    DemandPredictionResponse, StockCoverageResponse, ReorderPointResponse
)
from app.services.demand_service import (
    calculate_moving_average_demand,
    calculate_stock_coverage,
    calculate_reorder_point
)

router = APIRouter(prefix="/analytics", tags=["Pharmacy Intelligence & Analytics"])

@router.get("/demand/{pharmacy_id}/{medicine_id}", response_model=DemandPredictionResponse)
def get_demand_prediction(
    pharmacy_id: int,
    medicine_id: int,
    days: int = Query(30, description="Historical analysis window in days"),
    db: Session = Depends(get_db)
):
    """
    Demand Forecasting using Historical Sales Data (Moving Average Model).
    Sum of Recent Sales / Number of Recent Periods
    """
    res = calculate_moving_average_demand(db, pharmacy_id, medicine_id, days)
    return DemandPredictionResponse(**res)

@router.get("/stock-coverage/{pharmacy_id}/{medicine_id}", response_model=StockCoverageResponse)
def get_stock_coverage(
    pharmacy_id: int,
    medicine_id: int,
    db: Session = Depends(get_db)
):
    """
    Stock Coverage Days = Available Stock / Predicted Daily Demand
    Healthy (>14d), Moderate (7-14d), Low (<7d)
    """
    res = calculate_stock_coverage(db, pharmacy_id, medicine_id, 30)
    return StockCoverageResponse(**res)

@router.get("/reorder-point/{pharmacy_id}/{medicine_id}", response_model=ReorderPointResponse)
def get_reorder_point(
    pharmacy_id: int,
    medicine_id: int,
    lead_time: int = Query(3, description="Supplier lead time in days"),
    safety_stock: int = Query(20, description="Buffer safety stock units"),
    db: Session = Depends(get_db)
):
    """
    Reorder Point (ROP) = (Predicted Daily Demand * Supplier Lead Time) + Safety Stock
    Alerts if Available Stock <= Reorder Point.
    """
    res = calculate_reorder_point(db, pharmacy_id, medicine_id, lead_time, safety_stock)
    return ReorderPointResponse(**res)
