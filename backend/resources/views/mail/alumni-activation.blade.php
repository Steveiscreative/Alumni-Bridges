<!doctype html>
<html lang="en">
    <body style="font-family: Arial, sans-serif; color: #15342f; line-height: 1.6;">
        <h1 style="font-size: 24px;">Welcome to Alumni Bridges, {{ $firstName }}.</h1>
        <p>
            Use the secure link below to create your password and activate your
            alumni account.
        </p>
        <p>
            <a href="{{ $url }}" style="display: inline-block; padding: 12px 20px; background: #174d42; color: #fff; border-radius: 999px; text-decoration: none;">
                Activate my account
            </a>
        </p>
        <p>This link expires in one hour and can only be used once.</p>
        <p>If you did not request this email, no action is needed.</p>
    </body>
</html>
