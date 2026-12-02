"""按账号隔离的个人任务清单 API。"""

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import case
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.task import Task
from app.models.user import User
from app.schemas.task import TaskCreate, TaskOut, TaskUpdate

router = APIRouter(prefix="/tasks", tags=["任务清单"])


@router.get("", response_model=list[TaskOut], summary="列出我的任务")
def list_tasks(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Task).filter(Task.user_id == user.id).order_by(
        Task.is_completed.asc(),
        case((Task.due_date.is_(None), 1), else_=0),
        Task.due_date.asc(),
        Task.priority.desc(),
        Task.created_at.desc(),
    ).limit(1000).all()


@router.post("", response_model=TaskOut, status_code=201, summary="创建任务")
def create_task(payload: TaskCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    values = payload.model_dump()
    values["title"] = values["title"].strip()
    values["category"] = values["category"].strip()
    if not values["title"]:
        raise HTTPException(status_code=422, detail="任务名称不能为空")
    task = Task(user_id=user.id, **values)
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.patch("/{task_id}", response_model=TaskOut, summary="编辑任务")
def update_task(task_id: int, payload: TaskUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")
    changes = payload.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=422, detail="请至少提供一项修改")
    if "title" in changes:
        changes["title"] = (changes["title"] or "").strip()
        if not changes["title"]:
            raise HTTPException(status_code=422, detail="任务名称不能为空")
    if "category" in changes:
        changes["category"] = (changes["category"] or "").strip()
    for name, value in changes.items():
        setattr(task, name, value)
    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=204, summary="删除任务")
def delete_task(task_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")
    db.delete(task)
    db.commit()
    return Response(status_code=204)
