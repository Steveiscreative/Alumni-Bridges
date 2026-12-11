<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AlumniPasswordReset extends Mailable
{
    use Queueable;
    use SerializesModels;

    public function __construct(
        public readonly string $firstName,
        public readonly string $url,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Reset your Alumni Bridges password');
    }

    public function content(): Content
    {
        return new Content(view: 'mail.alumni-password-reset');
    }
}
