from django.test import TestCase, Client, override_settings
from django.contrib.auth.models import User, Group
from .models import Appointment

@override_settings(SECURE_SSL_REDIRECT=False)
class SecurityTests(TestCase):
    def test_public_admin_signup_disabled(self):
        self.assertEqual(self.client.get('/adminsignup').status_code, 403)
        self.assertEqual(self.client.post('/adminsignup', {}).status_code, 403)
        self.assertEqual(User.objects.count(), 0)

    def test_signup_requires_csrf(self):
        client = Client(enforce_csrf_checks=True)
        self.assertEqual(client.post('/mentorsignup', {}).status_code, 403)
        self.assertEqual(client.post('/menteesignup', {}).status_code, 403)

    def test_admin_actions_require_post(self):
        user = User.objects.create_user('admin-test', password='test-only-password')
        user.groups.add(Group.objects.create(name='ADMIN'))
        self.client.force_login(user)
        self.assertEqual(self.client.get('/approve-mentor/1').status_code, 405)
        self.assertEqual(self.client.get('/reject-mentor/1').status_code, 405)

    def test_mentor_cannot_delete_another_mentors_appointment(self):
        user = User.objects.create_user('mentor-test', password='test-only-password')
        user.groups.add(Group.objects.create(name='DOCTOR'))
        item = Appointment.objects.create(mentorId=user.id + 100, menteeId=1, description='Private')
        self.client.force_login(user)
        self.assertEqual(self.client.post(f'/delete-appointment/{item.id}').status_code, 404)
        self.assertTrue(Appointment.objects.filter(id=item.id).exists())

    def test_home_and_login_render(self):
        for path in ['/', '/mentorlogin', '/menteelogin']:
            self.assertEqual(self.client.get(path).status_code, 200)

    def test_logout_requires_post(self):
        self.assertEqual(self.client.get('/logout').status_code, 405)

    def test_profile_upload_rejects_active_content(self):
        from django.core.files.uploadedfile import SimpleUploadedFile
        from django.core.exceptions import ValidationError
        from .validators import validate_profile_image
        with self.assertRaises(ValidationError):
            validate_profile_image(SimpleUploadedFile('profile.svg', b'<svg onload="alert(1)"></svg>'))
        with self.assertRaises(ValidationError):
            validate_profile_image(SimpleUploadedFile('profile.png', b'not a png'))

    def test_profile_upload_accepts_png_and_preserves_position(self):
        from django.core.files.uploadedfile import SimpleUploadedFile
        from .validators import validate_profile_image
        image = SimpleUploadedFile('profile.png', b'\x89PNG\r\n\x1a\n' + b'fixture')
        validate_profile_image(image)
        self.assertEqual(image.tell(), 0)
