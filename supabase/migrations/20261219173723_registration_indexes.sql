create index registration_event on club.registrations(event_id);
create index participant_registration_status on club.participants(registration_id,event_id,status);
drop index club.participant_registration;
