-- avatar_url was never set. bank_details_on_file belongs to the payouts feature, whose own migration adds it.
ALTER TABLE users DROP COLUMN avatar_url, DROP COLUMN bank_details_on_file;
