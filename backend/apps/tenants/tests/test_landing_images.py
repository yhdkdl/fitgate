"""Security, tenancy, and validation tests for gym landing page image customization."""

import io

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.utils import timezone
from PIL import Image
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.accounts.tokens import get_tokens_for_user
from apps.tenants.models import GymTenant


def make_test_image(
    name: str = "banner.png", fmt: str = "PNG", size: tuple = (120, 80)
) -> SimpleUploadedFile:
    img = Image.new("RGB", size, color=(40, 120, 200))
    buf = io.BytesIO()
    img.save(buf, format=fmt)
    buf.seek(0)
    return SimpleUploadedFile(name, buf.getvalue(), content_type=f"image/{fmt.lower()}")


def auth_client(user: User, subdomain: str) -> APIClient:
    client = APIClient()
    client.defaults["HTTP_HOST"] = f"{subdomain}.localhost"
    tokens = get_tokens_for_user(user)
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access']}")
    return client


@pytest.fixture
def gym_a(db):
    return GymTenant.objects.create(
        name="Alpha Fitness",
        subdomain="alpha",
        tier=GymTenant.TIER_STARTER,
        status=GymTenant.STATUS_ACTIVE,
        contact_phone="+251911111111",
        public_contact_phone="+251911111111",
        tls_confirmed_at=timezone.now(),
    )


@pytest.fixture
def gym_b(db):
    return GymTenant.objects.create(
        name="Beta Fitness",
        subdomain="beta",
        tier=GymTenant.TIER_STARTER,
        status=GymTenant.STATUS_ACTIVE,
        contact_phone="+251922222222",
        public_contact_phone="+251922222222",
        tls_confirmed_at=timezone.now(),
    )


@pytest.fixture
def owner_a(db, gym_a):
    return User.objects.create_user(
        email="owner@alpha.com",
        password="Password123!",
        gym=gym_a,
        role=User.ROLE_OWNER,
        must_change_password=False,
    )


@pytest.fixture
def manager_a(db, gym_a):
    return User.objects.create_user(
        email="manager@alpha.com",
        password="Password123!",
        gym=gym_a,
        role=User.ROLE_MANAGER,
        must_change_password=False,
    )


@pytest.fixture
def member_a(db, gym_a):
    return User.objects.create_user(
        email="member@alpha.com",
        password="Password123!",
        gym=gym_a,
        role=User.ROLE_MEMBER,
        must_change_password=False,
    )


@pytest.fixture
def owner_b(db, gym_b):
    return User.objects.create_user(
        email="owner@beta.com",
        password="Password123!",
        gym=gym_b,
        role=User.ROLE_OWNER,
        must_change_password=False,
    )


@pytest.mark.django_db
class TestLandingImageUploadAndPermissions:
    """Ensure only the owning gym's Owner can customize landing photos and see them publicly."""

    def test_owner_can_upload_all_landing_slots_and_exposed_publicly(
        self, tmp_path, gym_a, owner_a
    ):
        slots = [
            "hero",
            "program_strength",
            "program_cardio",
            "program_coaching",
            "program_ai_plans",
            "about",
        ]
        client = auth_client(owner_a, "alpha")

        with override_settings(
            MEDIA_ROOT=tmp_path,
            CLOUDINARY_CLOUD_NAME="",
            CLOUDINARY_API_KEY="",
            CLOUDINARY_API_SECRET="",
        ):
            uploaded_urls = {}
            for slot in slots:
                res = client.post(
                    f"/api/media/gym-landing-image/{gym_a.id}/",
                    {"slot": slot, "image": make_test_image(f"{slot}.png")},
                    format="multipart",
                )
                assert res.status_code == 200
                data = res.json()
                assert data["slot"] == slot
                assert data["url"].startswith("/media/landing_images/")
                assert data["url"].endswith(".webp")
                uploaded_urls[slot] = data["url"]

            public_client = APIClient()
            public_client.defaults["HTTP_HOST"] = "alpha.localhost"
            entry_res = public_client.get("/api/public/gym-entry/")
            assert entry_res.status_code == 200
            custom = entry_res.json()["landing_customization"]
            assert custom["hero_image"] == uploaded_urls["hero"]
            assert custom["about_image"] == uploaded_urls["about"]
            assert (
                custom["program_images"]["strength"]
                == uploaded_urls["program_strength"]
            )
            assert custom["program_images"]["cardio"] == uploaded_urls["program_cardio"]
            assert (
                custom["program_images"]["coaching"]
                == uploaded_urls["program_coaching"]
            )
            assert (
                custom["program_images"]["ai_plans"]
                == uploaded_urls["program_ai_plans"]
            )

    def test_non_owner_and_cross_tenant_upload_denied(
        self, tmp_path, gym_a, manager_a, member_a, owner_b
    ):
        with override_settings(
            MEDIA_ROOT=tmp_path,
            CLOUDINARY_CLOUD_NAME="",
            CLOUDINARY_API_KEY="",
            CLOUDINARY_API_SECRET="",
        ):
            for user in (manager_a, member_a):
                client = auth_client(user, "alpha")
                res = client.post(
                    f"/api/media/gym-landing-image/{gym_a.id}/",
                    {"slot": "hero", "image": make_test_image()},
                    format="multipart",
                )
                assert res.status_code == 403

            cross_client = auth_client(owner_b, "beta")
            cross_res = cross_client.post(
                f"/api/media/gym-landing-image/{gym_a.id}/",
                {"slot": "hero", "image": make_test_image()},
                format="multipart",
            )
            assert cross_res.status_code == 404

    def test_rejects_invalid_slot_bad_file_and_unsafe_urls(
        self, tmp_path, gym_a, owner_a
    ):
        client = auth_client(owner_a, "alpha")

        with override_settings(
            MEDIA_ROOT=tmp_path,
            CLOUDINARY_CLOUD_NAME="",
            CLOUDINARY_API_KEY="",
            CLOUDINARY_API_SECRET="",
        ):
            bad_slot = client.post(
                f"/api/media/gym-landing-image/{gym_a.id}/",
                {"slot": "unknown_slot", "image": make_test_image()},
                format="multipart",
            )
            assert bad_slot.status_code == 400

            bad_file = client.post(
                f"/api/media/gym-landing-image/{gym_a.id}/",
                {
                    "slot": "hero",
                    "image": SimpleUploadedFile(
                        "script.txt", b"not an image", content_type="text/plain"
                    ),
                },
                format="multipart",
            )
            assert bad_file.status_code == 400

        bad_url_res = client.patch(
            "/api/gym/settings/",
            {
                "landing_customization": {
                    "hero_image": "javascript:alert(1)",
                }
            },
            format="json",
        )
        assert bad_url_res.status_code == 400

        reset_res = client.patch(
            "/api/gym/settings/",
            {
                "landing_customization": {
                    "about_image": "https://cdn.example.com/gym/about.jpg",
                    "program_images": {"strength": ""},
                }
            },
            format="json",
        )
        assert reset_res.status_code == 200
        assert (
            reset_res.json()["landing_customization"]["about_image"]
            == "https://cdn.example.com/gym/about.jpg"
        )
