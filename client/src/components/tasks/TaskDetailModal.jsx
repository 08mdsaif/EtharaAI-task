import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { taskAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Modal, Spinner, Avatar, StatusBadge, PriorityBadge } from '../shared/UI';
export const TaskDetailModal = ({ taskId, onClose, onUpdated }) => {
  const { user } = useAuth();
  const [task,    setTask]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [posting, setPosting] = useState(false);
  const load = useCallback(() => {
    taskAPI.get(taskId)
      .then(r => setTask(r.data))
      .catch(() => toast.error('Failed to load task'))
      .finally(() => setLoading(false));
  }, [taskId]);
  useEffect(() => { load(); }, [load]);
  const postComment = async () => {
    if (!comment.trim()) return;
    setPosting(true);
    try {
      await taskAPI.addComment(taskId, { text: comment });
      setComment('');
      load();
      onUpdated?.();
    } catch { toast.error('Failed to post comment'); }
    finally { setPosting(false); }
  };
  const deleteComment = async (commentId) => {
    try {
      await taskAPI.deleteComment?.(taskId, commentId);
      load();
    } catch { toast.error('Failed to delete comment'); }
  };
  const changeStatus = async (status) => {
    try {
      await taskAPI.update(taskId, { status });
      load();
      onUpdated?.();
    } catch { toast.error('Failed to update status'); }
  };
  return (
    <Modal title={task?.title || 'Task Detail'} onClose={onClose} width={580}>
      {loading ? <Spinner center /> : !task ? (
        <p style={{ color: 'var(--red)' }}>Task not found.</p>
      ) : (
        <div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            {task.dueDate && (
              <span style={{ fontSize: 12, color: 'var(--text-2)', padding: '3px 8px', background: 'var(--slate-100)', borderRadius: 20 }}>
                📅 {format(new Date(task.dueDate), 'MMM d, yyyy')}
              </span>
            )}
          </div>
          {task.description && (
            <div style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.7, marginBottom: 16, padding: 14, background: 'var(--slate-50)', borderRadius: 'var(--radius)' }}>
              {task.description}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Assignee</div>
              {task.assignee ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Avatar user={task.assignee} size={28} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{task.assignee.name}</span>
                </div>
              ) : (
                <span style={{ fontSize: 13, color: 'var(--text-3)' }}>Unassigned</span>
              )}
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Created by</div>
              {task.createdBy && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Avatar user={task.createdBy} size={28} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{task.createdBy.name}</span>
                </div>
              )}
            </div>
          </div>
          {(task.tags || []).length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
              {task.tags.map(t => (
                <span key={t} style={{ fontSize: 11, padding: '3px 10px', background: 'var(--indigo-light)', color: 'var(--indigo)', borderRadius: 20, fontWeight: 600 }}>{t}</span>
              ))}
            </div>
          )}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Update Status</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['todo', 'in-progress', 'review', 'done'].map(s => (
                <button key={s} onClick={() => changeStatus(s)} style={{
                  padding: '6px 14px', border: '1.5px solid', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  borderColor: task.status === s ? 'var(--indigo)' : 'var(--border)',
                  background:  task.status === s ? 'var(--indigo)' : 'transparent',
                  color:       task.status === s ? '#fff' : 'var(--text-2)',
                }}>
                  {s.replace('-', ' ')}
                </button>
              ))}
            </div>
          </div>
          <div style={{ borderTop: '1.5px solid var(--border)', paddingTop: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>
              💬 Comments ({(task.comments || []).length})
            </div>
            {(task.comments || []).length === 0 && (
              <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 16 }}>No comments yet. Be the first!</p>
            )}
            <div style={{ maxHeight: 240, overflowY: 'auto', marginBottom: 16 }}>
              {(task.comments || []).map((c, i) => (
                <div key={c._id || i} style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                  <Avatar user={c.user} size={32} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{c.user?.name || 'User'}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-3)' }}>
                        {c.createdAt ? format(new Date(c.createdAt), 'MMM d, HH:mm') : ''}
                      </span>
                      {c.user?._id === user._id && (
                        <button onClick={() => deleteComment(c._id)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--text-3)' }}>
                          Delete
                        </button>
                      )}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-1)', lineHeight: 1.6, padding: '8px 12px', background: 'var(--slate-50)', borderRadius: 'var(--radius)' }}>
                      {c.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Avatar user={user} size={32} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ flex: 1 }}>
                <textarea
                  className="form-control"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="Write a comment…"
                  rows={2}
                  onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) postComment(); }}
                  style={{ marginBottom: 8 }}
                />
                <button className="btn btn-primary btn-sm" onClick={postComment} disabled={posting || !comment.trim()}>
                  {posting ? 'Posting…' : 'Post Comment'}
                </button>
                <span style={{ fontSize: 11, color: 'var(--text-3)', marginLeft: 10 }}>Ctrl+Enter to submit</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};
