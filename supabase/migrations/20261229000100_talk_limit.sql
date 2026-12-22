-- One conversation with Max takes about 14 replies, so 12 a day ended it halfway.
-- The limit shared by all learners (ai_settings.shared_per_day) still protects the free quota.
update private.ai_limits set per_day = 45 where kind = 'talk';
