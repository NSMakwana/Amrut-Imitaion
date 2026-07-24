import React, { useState } from 'react';
import { Star, MessageSquarePlus, Send, Sparkles, User } from 'lucide-react';
import { api } from '../services/api';

export default function FeedbackSection({ feedbacks, onFeedbackAdded }) {
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !comment) return;
    setSubmitting(true);
    try {
      await api.createFeedback({ customer_name: name, rating, comment });
      setName('');
      setComment('');
      setShowModal(false);
      if (onFeedbackAdded) onFeedbackAdded();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-12 px-4 max-w-7xl mx-auto border-t border-gold-500/10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs text-gold-400 font-semibold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Customer Testimonials
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-gold-gradient">
            What Our Buyers Say
          </h2>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold-600/20 border border-gold-500/40 text-gold-300 font-semibold text-xs hover:bg-gold-600/30 transition shadow-lg"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>Write a Review</span>
        </button>
      </div>

      {/* Feedbacks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {feedbacks.length === 0 ? (
          <div className="col-span-full py-8 text-center text-amber-200/50 text-xs italic">
            No customer reviews submitted yet. Be the first to share your experience!
          </div>
        ) : (
          feedbacks.map((fb) => (
            <div key={fb.id} className="p-5 rounded-2xl bg-velvet-800/40 border border-gold-500/15 space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gold-500/20 flex items-center justify-center text-gold-300">
                    <User className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-semibold text-white">{fb.customer_name}</span>
                </div>

                <div className="flex items-center gap-0.5 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < fb.rating ? 'fill-gold-400 text-gold-400' : 'text-amber-900/40'}`}
                    />
                  ))}
                </div>
              </div>

              <p className="text-xs text-amber-100/70 font-light leading-relaxed italic">
                "{fb.comment}"
              </p>
            </div>
          ))
        )}
      </div>

      {/* Submit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-velvet-900 border border-gold-500/30 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="font-serif text-xl font-bold text-gold-gradient">
              Submit Customer Feedback
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-amber-200 font-medium mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-velvet-800 border border-gold-500/20 text-white focus:outline-none focus:border-gold-400"
                />
              </div>

              <div>
                <label className="block text-amber-200 font-medium mb-1">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className={`p-2 rounded-lg text-sm transition ${
                        rating >= star ? 'bg-gold-500/20 text-gold-400 font-bold' : 'bg-velvet-800 text-amber-200/40'
                      }`}
                    >
                      ★ {star}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-amber-200 font-medium mb-1">Your Experience / Feedback</label>
                <textarea
                  rows="3"
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us about the quality, finish, or fast delivery..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-velvet-800 border border-gold-500/20 text-white focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-1/2 py-2.5 rounded-xl bg-velvet-800 text-amber-200 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-1/2 py-2.5 rounded-xl bg-gradient-to-r from-gold-600 to-amber-500 text-velvet-900 font-bold hover:brightness-110"
                >
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
