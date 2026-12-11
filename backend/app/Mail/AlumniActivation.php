<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AlumniActivation extends Mailable
{
    use Queueable;
    use SerializesModels;

    public function __construct(
        public readonly string $firstName,
        public readonly string $url,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Activate your Alumni Bridges account');
    }

    public function content(): Content
    {
        return new Content(view: 'mail.alumni-activation');
    }
}
