from rest_framework.permissions import SAFE_METHODS, BasePermission


class StaffOrReadOnly(BasePermission):
    """Expose catalog reads publicly and reserve writes for store staff."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)
