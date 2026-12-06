-assumenosideeffects class kotlin.jvm.internal.Intrinsics {
    public static void check*(...);
}
# Puente JavaScript -> Android: R8 no debe renombrar ni quitar estos métodos.
-keepclassmembers class com.consultoriatramo.ejes.MainActivity$Puente {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
-allowaccessmodification
-repackageclasses
