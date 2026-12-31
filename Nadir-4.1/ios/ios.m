typedef struct {double x,y;} CGPoint;
typedef struct {double width,height;} CGSize;
typedef struct {CGPoint origin;CGSize size;} CGRect;
@interface NSObject
+(id)alloc;
-(id)init;
@end
@interface NSString:NSObject @end
@interface NSBundle:NSObject
+(NSBundle*)mainBundle;
-(id)URLForResource:(NSString*)name withExtension:(NSString*)ext;
@end
@interface UIScreen:NSObject
+(UIScreen*)mainScreen;
-(CGRect)bounds;
@end
@interface UIWindow:NSObject
-(id)initWithFrame:(CGRect)frame;
-(void)setRootViewController:(id)vc;
-(void)makeKeyAndVisible;
@end
@interface UIViewController:NSObject
-(void)setView:(id)view;
@end
@interface WKWebViewConfiguration:NSObject
-(void)setAllowsInlineMediaPlayback:(_Bool)value;
@end
@interface WKWebView:NSObject
-(id)initWithFrame:(CGRect)f configuration:(id)c;
-(id)loadFileURL:(id)url allowingReadAccessToURL:(id)read;
@end
@interface SledDelegate:NSObject {UIWindow *_window;}
-(UIWindow*)window;
@end
@implementation SledDelegate
-(UIWindow*)window{return _window;}
-(_Bool)application:(id)app didFinishLaunchingWithOptions:(id)opts {
 CGRect frame=[[UIScreen mainScreen] bounds];
 _window=[[UIWindow alloc] initWithFrame:frame];
 UIViewController *vc=[[UIViewController alloc] init];
 WKWebViewConfiguration *cfg=[[WKWebViewConfiguration alloc] init];
 [cfg setAllowsInlineMediaPlayback:1];
 WKWebView *view=[[WKWebView alloc] initWithFrame:frame configuration:cfg];
 [vc setView:view];[_window setRootViewController:vc];[_window makeKeyAndVisible];
 id url=[[NSBundle mainBundle] URLForResource:@"index" withExtension:@"html"];
 [view loadFileURL:url allowingReadAccessToURL:url];return 1;
}
@end
extern int UIApplicationMain(int,char**,id,id);
int main(int argc,char**argv){@autoreleasepool{return UIApplicationMain(argc,argv,0,@"SledDelegate");}}
