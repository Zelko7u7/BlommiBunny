package com.bloomibunny.security;

import com.bloomibunny.controller.*;
import com.bloomibunny.dto.AuthDtos.*;
import com.bloomibunny.dto.ProductDtos.ProductResponse;
import com.bloomibunny.entity.AppUser;
import com.bloomibunny.entity.Role;
import com.bloomibunny.repository.AppUserRepository;
import com.bloomibunny.service.*;
import org.junit.jupiter.api.*;
import org.springframework.context.annotation.*;
import org.springframework.data.domain.PageImpl;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;
import org.springframework.test.context.web.WebAppConfiguration;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import org.springframework.beans.factory.annotation.Autowired;
import java.math.BigDecimal;
import java.util.*;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringJUnitConfig(AccessControlTest.Config.class)
@WebAppConfiguration
class AccessControlTest {
 @Configuration @EnableWebMvc @EnableWebSecurity
 @Import({SecurityConfig.class,ProductImageController.class,InventoryLotController.class,ProductController.class,StoreController.class,AuthController.class,FavoriteController.class,SaleController.class,TransactionController.class,com.bloomibunny.exception.ApiExceptionHandler.class})
 static class Config {
  @Bean ProductService products(){return mock(ProductService.class);}
  @Bean ProductImageStorage imageStorage(){return mock(ProductImageStorage.class);}
  @Bean InventoryLotService lots(){return mock(InventoryLotService.class);}
  @Bean com.bloomibunny.repository.ProductRepository productRows(){return mock(com.bloomibunny.repository.ProductRepository.class);}
  @Bean AuthService auth(){return mock(AuthService.class);}
  @Bean FavoriteService favorites(){return mock(FavoriteService.class);}
  @Bean AdminSaleService adminSales(){return mock(AdminSaleService.class);}
  @Bean SalePaymentService salePayments(){return mock(SalePaymentService.class);}
  @Bean AdminPurchaseService adminPurchases(){return mock(AdminPurchaseService.class);}
  @Bean AdminExpenseService adminExpenses(){return mock(AdminExpenseService.class);}
  @Bean AppUserRepository users(){return mock(AppUserRepository.class);}
  @Bean JwtService jwt(){var jwt=new JwtService();ReflectionTestUtils.setField(jwt,"secret","test-bloomi-secret-long-enough-for-hmac-256-signing");ReflectionTestUtils.setField(jwt,"expiration",86400000L);return jwt;}
  @Bean JwtAuthFilter filter(JwtService jwt,AppUserRepository users){return new JwtAuthFilter(jwt,users);}
  @Bean static org.springframework.context.support.PropertySourcesPlaceholderConfigurer properties(){var config=new org.springframework.context.support.PropertySourcesPlaceholderConfigurer();var p=new Properties();p.setProperty("app.cors.allowed-origin","http://localhost:5173,https://bloomibunny.com,https://www.bloomibunny.com,https://bloomibunny.pages.dev");p.setProperty("jwt.secret","test-bloomi-secret-long-enough-for-hmac-256-signing");p.setProperty("jwt.expiration-ms","86400000");config.setProperties(p);return config;}
 }

 @Autowired WebApplicationContext context;
 @Autowired ProductService products;
 @Autowired ProductImageStorage imageStorage;
 @Autowired AuthService auth;
 @Autowired FavoriteService favorites;
 @Autowired AdminSaleService adminSales;
 @Autowired SalePaymentService salePayments;
 @Autowired AdminPurchaseService adminPurchases;
 @Autowired AdminExpenseService adminExpenses;
 @Autowired AppUserRepository users;
 @Autowired JwtService jwt;
 MockMvc mvc;

 @BeforeEach void setup(){
  reset(products,auth,users,favorites,adminSales,adminPurchases,adminExpenses,salePayments,imageStorage);
  mvc=MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
  var product=new ProductResponse(1L,"Gloss","GLOSS-1",1L,"Labiales",null,null,2L,"Proveedor privado","Descripción",null,null,new BigDecimal("5000"),new BigDecimal("12000"),new BigDecimal("7000"),3,1,null,true,"/products/gloss.png","OK",false,true,0L,null,null,java.time.Instant.parse("2026-11-18T12:00:00Z"),0,new BigDecimal("12000"));
  when(products.list(anyString(),anyInt(),anyInt(),anyString())).thenReturn(new PageImpl<>(List.of(product),org.springframework.data.domain.PageRequest.of(0,20),1));
  when(products.publicList(anyString(),anyInt(),anyInt())).thenReturn(new PageImpl<>(List.of(product),org.springframework.data.domain.PageRequest.of(0,20),1));
  when(products.get(1L)).thenReturn(product);
 }

 @Test void guestCanBrowseWithoutSeeingInternalData()throws Exception{
  mvc.perform(get("/api/products/1/lots")).andExpect(status().isUnauthorized());
  mvc.perform(get("/api/store/products")).andExpect(status().isOk()).andExpect(jsonPath("$.content[0].salePrice").value(12000)).andExpect(jsonPath("$.content[0].purchasePrice").doesNotExist()).andExpect(jsonPath("$.content[0].profit").doesNotExist()).andExpect(jsonPath("$.content[0].supplier").doesNotExist());
  mvc.perform(get("/api/products")).andExpect(status().isUnauthorized());
  mvc.perform(get("/api/products/summary")).andExpect(status().isUnauthorized());
 }
 @Test void corsAllowsOnlyConfiguredStoreOrigins()throws Exception{
  for(var origin:List.of("http://localhost:5173","https://bloomibunny.com","https://www.bloomibunny.com","https://bloomibunny.pages.dev"))
   mvc.perform(options("/api/store/products").header("Origin",origin).header("Access-Control-Request-Method","GET"))
    .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin",origin)).andExpect(header().string("Access-Control-Allow-Credentials","true"));
  mvc.perform(options("/api/store/products").header("Origin","https://attacker.example").header("Access-Control-Request-Method","GET"))
   .andExpect(status().isForbidden());
 }
 @Test void guestCannotUploadImages()throws Exception{
  mvc.perform(multipart("/api/media/images").file(new org.springframework.mock.web.MockMultipartFile("file","photo.png","image/png",new byte[]{1}))).andExpect(status().isUnauthorized());verifyNoInteractions(imageStorage);
 }
 @Test @WithMockUser(roles="CUSTOMER") void customerCannotUploadImages()throws Exception{
  mvc.perform(multipart("/api/media/images").file(new org.springframework.mock.web.MockMultipartFile("file","photo.png","image/png",new byte[]{1}))).andExpect(status().isForbidden());verifyNoInteractions(imageStorage);
 }
 @Test @WithMockUser(roles="ADMIN") void adminUploadReturnsPublicUrlWithoutChangingProducts()throws Exception{
  when(imageStorage.store(any())).thenReturn(new ProductImageStorage.StoredImage("00000000-0000-0000-0000-000000000001.png",null,"image/png",10));
  mvc.perform(multipart("/api/media/images").file(new org.springframework.mock.web.MockMultipartFile("file","photo.png","image/png",new byte[]{1}))).andExpect(status().isCreated()).andExpect(jsonPath("$.imageUrl").value("http://localhost/api/store/media/00000000-0000-0000-0000-000000000001.png"));
  verify(products,never()).create(any());verify(products,never()).update(any(),any());
 }
 @Test @WithMockUser(roles="ADMIN") void missingImageIsAValidationError()throws Exception{
  mvc.perform(multipart("/api/media/images")).andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("IMAGE_REQUIRED"));verifyNoInteractions(imageStorage);
 }
 @Test void publicImageReadsDoNotRequireAnAccount()throws Exception{
  when(imageStorage.file(anyString())).thenThrow(new com.bloomibunny.exception.ProductImageException(org.springframework.http.HttpStatus.NOT_FOUND,"Fotografía no encontrada."));
  mvc.perform(get("/api/store/media/00000000-0000-0000-0000-000000000001.png")).andExpect(status().isNotFound());verify(imageStorage).file(anyString());
 }

 @Test @WithMockUser(roles="CUSTOMER") void customerCannotReadPurchaseLots()throws Exception{mvc.perform(get("/api/products/1/lots")).andExpect(status().isForbidden());}
 @Test @WithMockUser(roles="ADMIN") void adminCanReadPurchaseLots()throws Exception{
  var rows=context.getBean(com.bloomibunny.repository.ProductRepository.class);var p=new com.bloomibunny.entity.Product();when(rows.findById(1L)).thenReturn(Optional.of(p));
  when(context.getBean(InventoryLotService.class).list(p)).thenReturn(List.of(new InventoryLotService.LotResponse("opening","Saldo inicial",java.time.LocalDate.of(2026,1,1),3,new BigDecimal("10000"),new BigDecimal("30000"),true)));
  mvc.perform(get("/api/products/1/lots")).andExpect(status().isOk()).andExpect(jsonPath("$[0].remaining").value(3)).andExpect(jsonPath("$[0].costValue").value(30000));
 }

 @Test @WithMockUser(roles="ADMIN") void malformedDatesAndProductMoneyAreRejected()throws Exception{
  mvc.perform(get("/api/purchases?from=fecha-invalida")).andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
  mvc.perform(post("/api/expenses").contentType("application/json").content("{\"date\":\"fecha-invalida\"}")).andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
  for(String price:List.of("1.001","1000000000000"))mvc.perform(post("/api/products").contentType("application/json").content("{\"name\":\"Producto\",\"code\":\"TEST\",\"categoryId\":1,\"purchasePrice\":0,\"salePrice\":"+price+",\"stock\":0,\"minimumStock\":0}")).andExpect(status().isBadRequest());
  verify(products,never()).create(any());verifyNoInteractions(adminPurchases,adminExpenses);
 }
 @Test void guestsCannotReadOrChangeFavorites()throws Exception{
  mvc.perform(get("/api/favorites")).andExpect(status().isUnauthorized());
  mvc.perform(put("/api/favorites/1")).andExpect(status().isUnauthorized());
  mvc.perform(delete("/api/favorites/1")).andExpect(status().isUnauthorized());
  verifyNoInteractions(favorites);
 }

 @Test @WithMockUser(username="cliente",roles="CUSTOMER") void favoritesAlwaysUseAuthenticatedAccount()throws Exception{
  when(favorites.list("cliente")).thenReturn(List.of());
  mvc.perform(get("/api/favorites?username=otra-persona")).andExpect(status().isOk()).andExpect(content().json("[]"));
  mvc.perform(put("/api/favorites/1?username=otra-persona")).andExpect(status().isNoContent());
  mvc.perform(delete("/api/favorites/1?username=otra-persona")).andExpect(status().isNoContent());
  verify(favorites).list("cliente");verify(favorites).add("cliente",1L);verify(favorites).remove("cliente",1L);
  verifyNoMoreInteractions(favorites);
 }

 @Test void productDetailsArePublicAndContainOnlyCommercialData()throws Exception{
  mvc.perform(get("/api/store/products/1")).andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Gloss")).andExpect(jsonPath("$.salePrice").value(12000)).andExpect(jsonPath("$.description").value("Descripción")).andExpect(jsonPath("$.purchasePrice").doesNotExist()).andExpect(jsonPath("$.profit").doesNotExist()).andExpect(jsonPath("$.supplier").doesNotExist()).andExpect(jsonPath("$.costConfirmed").doesNotExist());
 }

 @Test void disabledAndDeletedProductLinksReturnNotFound()throws Exception{
  var disabled=new ProductResponse(2L,"Gloss oculto","HIDDEN",1L,"Labiales",null,null,null,null,null,null,null,new BigDecimal("5000"),new BigDecimal("12000"),new BigDecimal("7000"),3,1,null,false,null,"OK",false,true,0L,null,null,java.time.Instant.parse("2026-11-18T12:00:00Z"),0,new BigDecimal("12000"));
  when(products.get(2L)).thenReturn(disabled);
  when(products.get(3L)).thenThrow(new com.bloomibunny.exception.ResourceNotFoundException("Producto no encontrado"));
  mvc.perform(get("/api/store/products/2")).andExpect(status().isNotFound());
  mvc.perform(get("/api/store/products/3")).andExpect(status().isNotFound());
 }

 ProductResponse variant(Long id,String shade){return new ProductResponse(id,"Labial Doble Vaquero Toy Story","TONE-"+id,1L,"Labios",null,null,2L,"Proveedor privado",null,shade,null,new BigDecimal("10000"),new BigDecimal("15000"),new BigDecimal("5000"),4,1,null,true,null,"OK",false,true,0L,"toy-story-labial",null,java.time.Instant.parse("2026-11-18T12:00:00Z"),0,new BigDecimal("15000"));}

 @Test void variantDetailsExposeAvailableTonesWithoutPrivateInventoryData()throws Exception{
  var tone2=variant(11L,"Tono 2");var tone3=variant(12L,"Tono 3");
  when(products.get(11L)).thenReturn(tone2);when(products.variants("toy-story-labial")).thenReturn(List.of(tone2,tone3));
  mvc.perform(get("/api/store/products/11")).andExpect(status().isOk())
   .andExpect(jsonPath("$.name").value("Labial Doble Vaquero Toy Story"))
   .andExpect(jsonPath("$.variants.length()").value(2))
   .andExpect(jsonPath("$.variants[0].shade").value("Tono 2"))
   .andExpect(jsonPath("$.variants[1].id").value(12))
   .andExpect(jsonPath("$.variants[1].stock").value(4))
   .andExpect(jsonPath("$.variants[0].purchasePrice").doesNotExist())
   .andExpect(jsonPath("$.variants[0].supplier").doesNotExist())
   .andExpect(jsonPath("$.variants[0].profit").doesNotExist());
 }

 @Test @WithMockUser(roles="CUSTOMER") void customerCannotReadOrWriteAdministration()throws Exception{
  for(String path:List.of("/api/products","/api/products/summary","/api/dashboard","/api/categories","/api/brands","/api/suppliers","/api/customers","/api/sales","/api/purchases","/api/expenses"))mvc.perform(get(path)).andExpect(status().isForbidden());
  mvc.perform(post("/api/products").contentType("application/json").content("{}")).andExpect(status().isForbidden());
  mvc.perform(put("/api/products/1").contentType("application/json").content("{}")).andExpect(status().isForbidden());
  mvc.perform(patch("/api/products/1/stock").contentType("application/json").content("{\"quantity\":100,\"reason\":\"test\"}")).andExpect(status().isForbidden());
  mvc.perform(patch("/api/products/1/status").contentType("application/json").content("{\"active\":true}")).andExpect(status().isForbidden());
  mvc.perform(delete("/api/products/1")).andExpect(status().isForbidden());
  mvc.perform(post("/api/auth/register").contentType("application/json").content("{}")).andExpect(status().isForbidden());
  verifyNoInteractions(products,auth);
 }

 @Test @WithMockUser(roles="EMPLOYEE") void legacyEmployeeCannotEnterAdministration()throws Exception{
  mvc.perform(get("/api/products")).andExpect(status().isForbidden());
  mvc.perform(get("/api/dashboard")).andExpect(status().isForbidden());
 }

 @Test @WithMockUser(roles="ADMIN") void adminCanReadPrivateProductData()throws Exception{
  mvc.perform(get("/api/products")).andExpect(status().isOk()).andExpect(jsonPath("$.content[0].purchasePrice").value(5000));
 }

 @Test void publicSignupAlwaysCreatesCustomer()throws Exception{
  when(auth.register(any())).thenReturn(new AuthResponse("token","cliente",Role.CUSTOMER));
  mvc.perform(post("/api/auth/signup").contentType("application/json").content("{\"username\":\"cliente\",\"password\":\"password123\"}")).andExpect(status().isCreated()).andExpect(jsonPath("$.role").value("CUSTOMER"));
  verify(auth).register(new RegisterRequest("cliente","password123",Role.CUSTOMER));
 }

 @Test void guestCannotUseAdministrativeRegistration()throws Exception{
  mvc.perform(post("/api/auth/register").contentType("application/json").content("{\"username\":\"intruso\",\"password\":\"fixture-password\",\"role\":\"ADMIN\"}")).andExpect(status().isUnauthorized());
  verifyNoInteractions(auth);
 }
 @Test @WithMockUser(roles="ADMIN") void evenAdminCannotUseAdministrativeRegistration()throws Exception{
  for(String path:List.of("/api/auth/register","/api/auth/register/")){
   mvc.perform(post(path).contentType("application/json").content("{\"username\":\"segunda-admin\",\"password\":\"fixture-password\",\"role\":\"ADMIN\"}")).andExpect(status().isForbidden());
  }
  verifyNoInteractions(auth);
 }
 @Test void injectedSignupRoleCannotGrantPrivileges()throws Exception{
  when(auth.register(any())).thenReturn(new AuthResponse("token","cliente",Role.CUSTOMER));
  for(String role:List.of("ADMIN","EMPLOYEE")){
   mvc.perform(post("/api/auth/signup").contentType("application/json").content("{\"username\":\"cliente\",\"password\":\"fixture-password\",\"role\":\""+role+"\"}")).andExpect(status().isCreated()).andExpect(jsonPath("$.role").value("CUSTOMER"));
  }
  verify(auth,times(2)).register(new RegisterRequest("cliente","fixture-password",Role.CUSTOMER));
 }

 @Test void guestCannotAccessSalesDetailsOrCancellation()throws Exception{
  mvc.perform(get("/api/sales/1")).andExpect(status().isUnauthorized());
  mvc.perform(post("/api/sales").contentType("application/json").content("{}")).andExpect(status().isUnauthorized());
  mvc.perform(post("/api/sales/1/cancel").contentType("application/json").content("{\"reason\":\"Cancelar compra\"}")).andExpect(status().isUnauthorized());verifyNoInteractions(adminSales);
 }
 @Test @WithMockUser(roles="CUSTOMER") void customerCannotAccessSalesDetailsOrCancellation()throws Exception{
  mvc.perform(get("/api/sales/1")).andExpect(status().isForbidden());
  mvc.perform(post("/api/sales").contentType("application/json").content("{}")).andExpect(status().isForbidden());
  mvc.perform(post("/api/sales/1/cancel").contentType("application/json").content("{\"reason\":\"Cancelar compra\"}")).andExpect(status().isForbidden());verifyNoInteractions(adminSales);
 }
 @Test @WithMockUser(username="administradora",roles="ADMIN") void adminCanListCreateAndCancelUsingAuthenticatedIdentity()throws Exception{
  when(adminSales.list("",null,null,null,null,0,20)).thenReturn(new PageImpl<>(List.of(),org.springframework.data.domain.PageRequest.of(0,20),0));
  mvc.perform(get("/api/sales")).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(0));
  mvc.perform(post("/api/sales").contentType("application/json").content("{\"requestId\":\"00000000-0000-0000-0000-000000000001\",\"paymentMethod\":\"CASH\",\"channel\":\"WHATSAPP\",\"discount\":0,\"items\":[{\"productId\":1,\"quantity\":1}]}")).andExpect(status().isCreated());
  verify(adminSales).create(any(),eq("administradora"));
  mvc.perform(post("/api/sales/1/cancel").contentType("application/json").content("{\"reason\":\"Cliente cancela\"}")).andExpect(status().isOk());verify(adminSales).cancel(1L,"Cliente cancela","administradora");
 }
 @Test @WithMockUser(roles="ADMIN") void invalidSalesNeverReachTheService()throws Exception{
  mvc.perform(post("/api/sales").contentType("application/json").content("{\"paymentMethod\":\"CASH\",\"items\":[]}")).andExpect(status().isBadRequest());
  mvc.perform(post("/api/sales/1/cancel").contentType("application/json").content("{\"reason\":\"no\"}")).andExpect(status().isBadRequest());verifyNoInteractions(adminSales);
 }
 @Test void guestsCannotAccessPurchasesOrExpenses()throws Exception{
  for(var kind:List.of("purchases","expenses")){mvc.perform(get("/api/"+kind)).andExpect(status().isUnauthorized());mvc.perform(get("/api/"+kind+"/1")).andExpect(status().isUnauthorized());mvc.perform(post("/api/"+kind).contentType("application/json").content("{}")).andExpect(status().isUnauthorized());mvc.perform(post("/api/"+kind+"/1/cancel").contentType("application/json").content("{\"reason\":\"Cancelar registro\"}")).andExpect(status().isUnauthorized());}verifyNoInteractions(adminPurchases,adminExpenses);
 }
 @Test @WithMockUser(roles="CUSTOMER") void customersCannotAccessPurchasesOrExpenses()throws Exception{
  for(var kind:List.of("purchases","expenses")){mvc.perform(get("/api/"+kind)).andExpect(status().isForbidden());mvc.perform(post("/api/"+kind).contentType("application/json").content("{}")).andExpect(status().isForbidden());mvc.perform(post("/api/"+kind+"/1/cancel").contentType("application/json").content("{\"reason\":\"Cancelar registro\"}")).andExpect(status().isForbidden());}verifyNoInteractions(adminPurchases,adminExpenses);
 }
 @Test @WithMockUser(username="administradora",roles="ADMIN") void purchaseAndExpenseUseAuthenticatedActor()throws Exception{
  mvc.perform(post("/api/purchases").contentType("application/json").content("{\"requestId\":\"00000000-0000-0000-0000-000000000001\",\"supplierId\":1,\"date\":\"2026-01-15\",\"items\":[{\"productId\":1,\"quantity\":2,\"unitCost\":1000}]}" )).andExpect(status().isCreated());verify(adminPurchases).create(any(),eq("administradora"));
  mvc.perform(post("/api/expenses").contentType("application/json").content("{\"requestId\":\"00000000-0000-0000-0000-000000000002\",\"category\":\"Publicidad\",\"description\":\"Campaña\",\"date\":\"2026-01-15\",\"amount\":1000,\"paymentMethod\":\"TRANSFER\"}" )).andExpect(status().isCreated());verify(adminExpenses).create(any(),eq("administradora"));
  mvc.perform(post("/api/purchases/1/cancel").contentType("application/json").content("{\"reason\":\"Recepción duplicada\"}")).andExpect(status().isOk());verify(adminPurchases).cancel(1L,"Recepción duplicada","administradora");
  mvc.perform(post("/api/expenses/1/cancel").contentType("application/json").content("{\"reason\":\"Gasto duplicado\"}")).andExpect(status().isOk());verify(adminExpenses).cancel(1L,"Gasto duplicado","administradora");
 }
 @Test @WithMockUser(roles="ADMIN") void invalidOperationsAreRejectedAndExpenseCannotBeDeleted()throws Exception{
  for(var kind:List.of("purchases","expenses")){mvc.perform(post("/api/"+kind).contentType("application/json").content("{}")).andExpect(status().isBadRequest());mvc.perform(post("/api/"+kind+"/1/cancel").contentType("application/json").content("{\"reason\":\"no\"}")).andExpect(status().isBadRequest());}mvc.perform(delete("/api/expenses/1")).andExpect(status().isMethodNotAllowed());verifyNoInteractions(adminPurchases,adminExpenses);
 }
 @Test void tokenDoesNotKeepOldAdminPrivileges()throws Exception{
  var user=new AppUser();user.setUsername("oldadmin");user.setRole(Role.ADMIN);
  String token=jwt.generate(user);
  user.setRole(Role.CUSTOMER);
  when(users.findByUsername("oldadmin")).thenReturn(Optional.of(user));
  mvc.perform(get("/api/products").header("Authorization","Bearer "+token)).andExpect(status().isForbidden());
  user.setActive(false);
  mvc.perform(get("/api/products").header("Authorization","Bearer "+token)).andExpect(status().isUnauthorized());
 }
 @Test void guestsCannotRecordPaymentsOrAuthorizeCollections()throws Exception{
  for(var path:List.of("/api/sales/1/payments","/api/sales/1/payments/2/cancel","/api/sales/1/collection","/api/sales/1/payments/review"))mvc.perform(post(path).contentType("application/json").content("{}")).andExpect(status().isUnauthorized());
  verifyNoInteractions(salePayments);
 }
 @Test @WithMockUser(roles="CUSTOMER") void customersCannotChangePaymentsOrCollections()throws Exception{
  for(var path:List.of("/api/sales/1/payments","/api/sales/1/payments/2/cancel","/api/sales/1/collection","/api/sales/1/payments/review"))mvc.perform(post(path).contentType("application/json").content("{}")).andExpect(status().isForbidden());
  verifyNoInteractions(salePayments);
 }
 @Test @WithMockUser(username="administradora",roles="ADMIN") void paymentAndAuthorizationUseAuthenticatedActor()throws Exception{
  mvc.perform(post("/api/sales/1/payments").contentType("application/json").content("{\"requestId\":\"00000000-0000-0000-0000-000000000003\",\"amount\":5000,\"date\":\"2026-10-30\",\"paymentMethod\":\"CASH\",\"recordedBy\":\"suplantada\"}")).andExpect(status().isCreated());
  verify(salePayments).add(eq(1L),any(),eq("administradora"));
  mvc.perform(post("/api/sales/1/collection").contentType("application/json").content("{\"expectedVersion\":1,\"authorized\":true,\"reason\":\"Comprobante revisado\"}")).andExpect(status().isOk());verify(salePayments).authorize(eq(1L),any(),eq("administradora"));
 }
 @Test @WithMockUser(roles="ADMIN") void invalidPaymentRequestsNeverReachService()throws Exception{
  for(var value:List.of("0","-1","0.001"))mvc.perform(post("/api/sales/1/payments").contentType("application/json").content("{\"requestId\":\"00000000-0000-0000-0000-000000000003\",\"amount\":"+value+",\"date\":\"2026-10-30\",\"paymentMethod\":\"CASH\"}")).andExpect(status().isBadRequest());
  mvc.perform(post("/api/sales/1/collection").contentType("application/json").content("{\"authorized\":true,\"reason\":\"ok\"}")).andExpect(status().isBadRequest());verifyNoInteractions(salePayments);
 }
}
