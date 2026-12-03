from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view
from rest_framework import filters, viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import Category, Order, Product
from .permissions import StaffOrReadOnly
from .serializers import CategorySerializer, OrderSerializer, ProductSerializer, StoreTokenSerializer


class LoginView(TokenObtainPairView):
    serializer_class = StoreTokenSerializer
    permission_classes = [AllowAny]
    authentication_classes = []


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]
    authentication_classes = [JWTAuthentication]
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related("items__product")

    def perform_create(self, serializer):
        serializer.save()


class CategoryViewSet(viewsets.ModelViewSet):
    """CRUD de categorías. El catálogo es público: no pide token de acceso."""

    serializer_class = CategorySerializer
    queryset = Category.objects.all()
    permission_classes = [StaffOrReadOnly]
    authentication_classes = [JWTAuthentication]
    filter_backends = [filters.SearchFilter]
    search_fields = ["name", "description"]


@extend_schema_view(
    list=extend_schema(
        parameters=[
            OpenApiParameter(
                "category",
                int,
                description="Solo los productos de esta categoría (id).",
            ),
        ]
    )
)
class ProductViewSet(viewsets.ModelViewSet):
    """CRUD de productos con la categoría anidada en la respuesta."""

    serializer_class = ProductSerializer
    permission_classes = [StaffOrReadOnly]
    authentication_classes = [JWTAuthentication]
    filter_backends = [filters.SearchFilter]
    search_fields = ["name", "description"]

    def get_queryset(self):
        queryset = Product.objects.select_related("category").all()
        category = self.request.query_params.get("category")
        if category and category.isdigit():
            queryset = queryset.filter(category_id=int(category))
        return queryset
