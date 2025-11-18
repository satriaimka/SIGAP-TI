import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ticketsApi, commentsApi } from '../../api/tickets';
import { useAuthStore } from '../../store/authStore';
import type { Ticket, TicketComment } from '../../types/ticket';

export const TicketDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    if (id) {
      fetchTicketDetail();
      fetchComments();
    }
  }, [id]);

  const fetchTicketDetail = async () => {
    try {
      setLoading(true);
      const data = await ticketsApi.getTicket(parseInt(id!));
      setTicket(data);
    } catch (error) {
      console.error('Error fetching ticket:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const data = await commentsApi.getComments(parseInt(id!));
      setComments(data);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      setSubmittingComment(true);
      await commentsApi.addComment(parseInt(id!), commentText, false);
      setCommentText('');
      fetchComments();
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleCloseTicket = async () => {
    if (!confirm('Apakah Anda yakin ingin menutup tiket ini?')) return;
    
    try {
      await ticketsApi.closeTicket(parseInt(id!));
      fetchTicketDetail();
    } catch (error) {
      console.error('Error closing ticket:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { bg: string; text: string; label: string }> = {
      submitted: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Submitted' },
      assigned: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Assigned' },
      in_progress: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'In Progress' },
      waiting_wo: { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Waiting WO' },
      resolved: { bg: 'bg-green-100', text: 'text-green-800', label: 'Resolved' },
      closed: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Closed' },
      unrepairable: { bg: 'bg-red-100', text: 'text-red-800', label: 'Unrepairable' },
      cancelled: { bg: 'bg-red-100', text: 'text-red-800', label: 'Cancelled' },
    };
    const { bg, text, label } = config[status] || config.submitted;
    return <span className={`px-3 py-1 text-sm font-medium rounded-full ${bg} ${text}`}>{label}</span>;
  };

  const getPriorityBadge = (priority: string) => {
    const config: Record<string, { bg: string; text: string }> = {
      low: { bg: 'bg-gray-100', text: 'text-gray-800' },
      medium: { bg: 'bg-blue-100', text: 'text-blue-800' },
      high: { bg: 'bg-orange-100', text: 'text-orange-800' },
      urgent: { bg: 'bg-red-100', text: 'text-red-800' },
    };
    const { bg, text } = config[priority] || config.low;
    return <span className={`px-3 py-1 text-sm font-medium rounded ${bg} ${text}`}>{priority.toUpperCase()}</span>;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Tiket tidak ditemukan</p>
        <Button onClick={() => navigate('/tickets')} className="mt-4">
          Kembali ke Daftar Tiket
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/tickets')}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{ticket.code}</h1>
              <p className="text-gray-600 mt-1">{ticket.title}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {getStatusBadge(ticket.status)}
            {getPriorityBadge(ticket.priority)}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ticket Information */}
            <Card title="Informasi Tiket">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Deskripsi</label>
                  <p className="mt-1 text-gray-900">{ticket.description}</p>
                </div>

                {ticket.type === 'repair' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500">Kategori Masalah</label>
                        <p className="mt-1 text-gray-900">{ticket.problem_category}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Lokasi</label>
                        <p className="mt-1 text-gray-900">{ticket.location}</p>
                      </div>
                    </div>
                    {ticket.asset_code && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Kode Asset</label>
                          <p className="mt-1 text-gray-900">{ticket.asset_code}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Nama Asset</label>
                          <p className="mt-1 text-gray-900">{ticket.asset_name}</p>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {ticket.type === 'zoom' && (
                  <>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Judul Meeting</label>
                      <p className="mt-1 text-gray-900">{ticket.meeting_title}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500">Tanggal</label>
                        <p className="mt-1 text-gray-900">{ticket.meeting_date}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Waktu</label>
                        <p className="mt-1 text-gray-900">{ticket.start_time} - {ticket.end_time}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Peserta</label>
                        <p className="mt-1 text-gray-900">{ticket.participant_count} orang</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500">PIC</label>
                        <p className="mt-1 text-gray-900">{ticket.pic_name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">No. HP PIC</label>
                        <p className="mt-1 text-gray-900">{ticket.pic_phone}</p>
                      </div>
                    </div>
                    {ticket.meeting_link && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Link Meeting</label>
                        <a href={ticket.meeting_link} target="_blank" rel="noopener noreferrer" className="mt-1 text-blue-600 hover:underline block">
                          {ticket.meeting_link}
                        </a>
                      </div>
                    )}
                  </>
                )}
              </div>
            </Card>

            {/* Comments */}
            <Card title="Komentar">
              <div className="space-y-4">
                {comments.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">Belum ada komentar</p>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="border-b border-gray-200 pb-4 last:border-0">
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-sm font-medium">
                            {comment.user?.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-gray-900">{comment.user?.name}</span>
                            <span className="text-sm text-gray-500">{formatDate(comment.created_at)}</span>
                          </div>
                          <p className="mt-1 text-gray-700">{comment.comment}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {/* Add Comment Form */}
                <form onSubmit={handleAddComment} className="pt-4 border-t border-gray-200">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Tulis komentar..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <div className="mt-3 flex justify-end">
                    <Button
                      type="submit"
                      isLoading={submittingComment}
                      disabled={!commentText.trim()}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                      Kirim Komentar
                    </Button>
                  </div>
                </form>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Details */}
            <Card title="Detail">
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-500">Pemohon</label>
                  <p className="mt-1 text-sm text-gray-900">{ticket.requester?.name}</p>
                  <p className="text-xs text-gray-500">{ticket.unit?.name}</p>
                </div>
                {ticket.assignee && (
                  <div>
                    <label className="text-xs font-medium text-gray-500">Ditugaskan ke</label>
                    <p className="mt-1 text-sm text-gray-900">{ticket.assignee.name}</p>
                  </div>
                )}
                <div>
                  <label className="text-xs font-medium text-gray-500">Dibuat</label>
                  <p className="mt-1 text-sm text-gray-900">{formatDate(ticket.created_at)}</p>
                </div>
                {ticket.resolved_at && (
                  <div>
                    <label className="text-xs font-medium text-gray-500">Diselesaikan</label>
                    <p className="mt-1 text-sm text-gray-900">{formatDate(ticket.resolved_at)}</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Actions */}
            <Card title="Aksi">
              <div className="space-y-2">
                {user?.roles.includes('super_admin') || user?.roles.includes('admin_layanan') ? (
                  <>
                    {ticket.status === 'submitted' && (
                      <Button className="w-full justify-center bg-blue-600 text-white hover:bg-blue-700">
                        Assign Teknisi
                      </Button>
                    )}
                    {(ticket.status === 'resolved' || ticket.status === 'unrepairable') && (
                      <Button 
                        onClick={handleCloseTicket}
                        className="w-full justify-center bg-green-600 text-white hover:bg-green-700"
                      >
                        Tutup Tiket
                      </Button>
                    )}
                  </>
                ) : null}
                
                <Button className="w-full justify-center border border-gray-300 text-gray-700 hover:bg-gray-50">
                  Cetak Tiket
                </Button>
              </div>
            </Card>
          </div>
        </div>
    </div>
  );
};
