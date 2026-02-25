from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta

from app.database import get_db
from app.models import Ticket, User 

router = APIRouter(
    prefix="/api/analytics",
    tags=["Analytics"]
)

@router.get("/dashboard")
def get_dashboard_analytics(db: Session = Depends(get_db)):
    # 1. Weekly Ticket Volume (Last 7 Days)
    # This WORKS with your current model because you have 'created_at'
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    
    daily_counts = db.query(
        func.date(Ticket.created_at).label('date'), 
        func.count(Ticket.id).label('count')
    ).filter(
        Ticket.created_at >= seven_days_ago
    ).group_by(
        func.date(Ticket.created_at)
    ).all()

    # Format for Graph
    weekly_data = []
    if daily_counts:
        for day in daily_counts:
            # Handle date formatting safely
            date_val = day.date if isinstance(day.date, str) else day.date.strftime("%Y-%m-%d")
            day_name = datetime.strptime(date_val, "%Y-%m-%d").strftime("%a")
            weekly_data.append({
                "name": day_name,
                "tickets": day.count
            })
    
    # Fill empty chart if no data
    if not weekly_data:
        today = datetime.utcnow()
        for i in range(7):
            day = today - timedelta(days=6-i)
            weekly_data.append({"name": day.strftime("%a"), "tickets": 0})

    # 2. Agent Status Logic (ADAPTED FOR YOUR CURRENT MODEL)
    # Since 'Ticket' has no 'agent_id', we cannot calculate who is "Active" vs "Idle" based on tickets.
    # FIX: We will just show Total Agents as "Idle" and 0 as "Active" to prevent the crash.
    
    total_agents = db.query(User).filter(User.role == "agent").count()
    
    # Placeholder logic until you add 'agent_id' to Ticket model
    agent_status = [
        {"name": "Active", "value": 0, "color": "#6366f1"},      # Indigo
        {"name": "Idle", "value": total_agents, "color": "#e2e8f0"} # Slate
    ]

    return {
        "weekly_volume": weekly_data,
        "agent_status": agent_status
    }