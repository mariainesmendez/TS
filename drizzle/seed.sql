-- Sample data for local/dev browsing. Images are external URLs (Unsplash) for now;
-- swap coverImageKey to an R2 object key once the bucket is enabled.
INSERT INTO user (id, name, email, email_verified, role, created_at, updated_at) VALUES
  ('usr_demo_vendor', 'Himalayan Trails', 'vendor@tripshor.com', 1, 'vendor', 1764000000, 1764000000),
  ('usr_demo_customer', 'Maria Mendez', 'customer@tripshor.com', 1, 'customer', 1764000000, 1764000000);

INSERT INTO vendors (id, user_id, business_name, slug, description, contact_email, country, status, commission_rate_bps, created_at, updated_at) VALUES
  ('ven_himalayan', 'usr_demo_vendor', 'Himalayan Trails', 'himalayan-trails', 'Local tour operator specializing in Kathmandu Valley and Everest region experiences.', 'vendor@tripshor.com', 'NP', 'approved', 1500, 1764000000, 1764000000);

INSERT INTO packages (id, vendor_id, slug, title, summary, description, destination, category, cover_image_key, base_price_cents, currency, duration_minutes, status, rating_avg, rating_count, created_at, updated_at) VALUES
  ('pkg_ktm_day', 'ven_himalayan', 'kathmandu-valley-day-tour', 'Kathmandu Valley UNESCO Day Tour', 'Visit Pashupatinath, Boudhanath, Swayambhunath and Patan Durbar Square in one day.', 'Full-day guided tour of four UNESCO World Heritage Sites in the Kathmandu Valley, including a private driver and licensed guide.', 'Kathmandu', 'tour', 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1200', 4500, 'USD', 480, 'published', 480, 32, 1764000000, 1764000000),
  ('pkg_pokhara_paraglide', 'ven_himalayan', 'pokhara-paragliding', 'Pokhara Paragliding Over Phewa Lake', 'Tandem paragliding flight with mountain views of the Annapurna range.', 'A 30-minute tandem paragliding flight launching from Sarangkot, with panoramic views of Phewa Lake and the Annapurna range.', 'Pokhara', 'activity', 'https://images.unsplash.com/photo-1600298881974-6be191ceeda1?w=1200', 9900, 'USD', 180, 'published', 495, 58, 1764000000, 1764000000),
  ('pkg_everest_flight', 'ven_himalayan', 'everest-mountain-flight', 'Everest Mountain Flight from Kathmandu', 'One-hour scenic mountain flight with close-up views of Mount Everest.', 'Early morning scenic flight departing Kathmandu, flying along the Himalayan range with guaranteed window seat views of Everest.', 'Kathmandu', 'activity', 'https://images.unsplash.com/photo-1544198365-f5d60b6d8190?w=1200', 22000, 'USD', 90, 'published', 470, 21, 1764000000, 1764000000),
  ('pkg_chitwan_safari', 'ven_himalayan', 'chitwan-jungle-safari-2d1n', 'Chitwan Jungle Safari (2D/1N)', 'Two-day jungle safari with jeep drive, canoeing, and a Tharu cultural show.', 'Overnight package including jeep safari, canoe ride on the Rapti River, nature walk, and a Tharu stick dance cultural evening.', 'Chitwan', 'tour', 'https://images.unsplash.com/photo-1549366021-9f761d450615?w=1200', 12000, 'USD', 2880, 'published', 460, 14, 1764000000, 1764000000);

INSERT INTO package_options (id, package_id, name, price_cents, currency, max_pax, is_active) VALUES
  ('opt_ktm_adult', 'pkg_ktm_day', 'Adult', 4500, 'USD', 10, 1),
  ('opt_ktm_child', 'pkg_ktm_day', 'Child (5-12)', 2500, 'USD', 10, 1),
  ('opt_pokhara_solo', 'pkg_pokhara_paraglide', 'Tandem Flight', 9900, 'USD', 1, 1),
  ('opt_everest_window', 'pkg_everest_flight', 'Window Seat', 22000, 'USD', 1, 1),
  ('opt_chitwan_double', 'pkg_chitwan_safari', 'Double Room (2 pax)', 12000, 'USD', 2, 1);

INSERT INTO availability (id, package_option_id, date, capacity, booked) VALUES
  ('avail_ktm_1', 'opt_ktm_adult', '2026-12-05', 15, 3),
  ('avail_ktm_2', 'opt_ktm_adult', '2026-12-06', 15, 0),
  ('avail_pokhara_1', 'opt_pokhara_solo', '2026-12-05', 8, 2),
  ('avail_everest_1', 'opt_everest_window', '2026-12-10', 12, 5),
  ('avail_chitwan_1', 'opt_chitwan_double', '2026-12-08', 6, 1);
