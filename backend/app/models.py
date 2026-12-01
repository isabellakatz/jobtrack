from datetime import date, datetime, time

import sqlalchemy
from sqlalchemy import Date, DateTime, String, Text, Time, func, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column


from app.database import Base

class User(Base):
    # A registered JobTrack user. 
    
    __tablename__= "users"
    
    id = sqlalchemy.Column(
        sqlalchemy.Integer,
        primary_key=True
    )
    
    email = sqlalchemy.Column(
        sqlalchemy.String(255),
        unique=True,
        nullable=False
    )
    
    # Store only the password hash, never the original password.
    hashed_password = sqlalchemy.Column(    
        sqlalchemy.String(255),
        nullable=False
    )
    
    # PostgreSQL sets the timestamp when the row is inserted.
    created_at = sqlalchemy.Column(
        sqlalchemy.DateTime,
        server_default=sqlalchemy.func.now()
    )
    
    first_name = sqlalchemy.Column(
        sqlalchemy.String(100),
        nullable=True
    )

    last_name = sqlalchemy.Column(
        sqlalchemy.String(100),
        nullable=True
    )

class JobApplication(Base):
    # A job application belonging to one user.
    
    __tablename__ = "job_applications"

    # Foreign key identifying the owner; one user can have many applications.
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )
   
    # unique id for each job application (primary key) 
    id: Mapped[int] = mapped_column(primary_key=True)

    company: Mapped[str] = mapped_column(String(200), nullable=False)
    job_title: Mapped[str] = mapped_column(String(200), nullable=False)

    location: Mapped[str | None] = mapped_column(String(200), nullable=True)
    job_url: Mapped[str | None] = mapped_column(Text, nullable=True)

    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    requirements: Mapped[str | None] = mapped_column(Text, nullable=True)

    status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="saved",
    )

    applied_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Set on INSERT by the database.
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=func.now(),
    )

# any updates done with the application
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )
    
    
class CalendarEvent(Base):
    # A calendar event belonging to one user.
    
    __tablename__ = "calendar_events"
    
    # Foreign key identifying the owner; one user can have many events.
    user_id: Mapped[int] = mapped_column(
    ForeignKey("users.id"),
    nullable=False,
    index=True,
)

    id: Mapped[int] = mapped_column(primary_key=True)

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    event_date: Mapped[date] = mapped_column(Date, nullable=False)
    start_time: Mapped[time | None] = mapped_column(Time, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=func.now(),
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )