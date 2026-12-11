<!doctype html>
<html lang="en">
    <body style="font-family: Arial, sans-serif; color: #15342f; line-height: 1.6;">
        <h1 style="font-size: 24px;">Password reset requested</h1>
        <p>
            Hello {{ $firstName }}, use the secure link below to choose a new
            Alumni Bridges password.
        </p>
        <p>
            <a href="{{ $url }}" style="display: inline-block; padding: 12px 20px; background: #174d42; color: #fff; border-radius: 999px; text-decoration: none;">
                Reset my password
            </a>
        </p>
        <p>This link expires in 30 minutes and can only be used once.</p>
        <p>If you did not request a reset, no action is needed.</p>
    </body>
</html>
