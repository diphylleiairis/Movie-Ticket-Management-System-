import com.github.javaparser.JavaParser;
import com.github.javaparser.ast.CompilationUnit;
import com.github.javaparser.ast.body.MethodDeclaration;
import com.github.javaparser.ast.expr.*;
import com.github.javaparser.ast.stmt.*;
import com.github.javaparser.ast.visitor.VoidVisitorAdapter;
import java.nio.file.*;
import java.util.*;

public class ScanReview {
  static String csv(String s) { return "\"" + s.replace("\"", "\"\"") + "\""; }
  static class Collector extends VoidVisitorAdapter<Void> {
    List<MethodCallExpr> calls = new ArrayList<>(); int conditions=0;
    @Override public void visit(MethodCallExpr n, Void arg) {
      String x=n.getNameAsString();
      if (x.startsWith("assertArrayEquals") || x.startsWith("assertEquals") || x.startsWith("assertNotSame") || x.startsWith("assertSame") || x.startsWith("assertThrows") || x.startsWith("assertThat") || x.equals("assertFalse") || x.equals("assertNotNull") || x.equals("assertNull") || x.equals("assertTrue") || x.equals("fail")) calls.add(n);
      super.visit(n,arg);
    }
    @Override public void visit(IfStmt n, Void arg) { conditions++; super.visit(n,arg); }
    @Override public void visit(SwitchStmt n, Void arg) { conditions++; super.visit(n,arg); }
    @Override public void visit(ForStmt n, Void arg) { conditions++; super.visit(n,arg); }
    @Override public void visit(ForeachStmt n, Void arg) { conditions++; super.visit(n,arg); }
    @Override public void visit(WhileStmt n, Void arg) { conditions++; super.visit(n,arg); }
    @Override public void visit(ConditionalExpr n, Void arg) { conditions++; super.visit(n,arg); }
  }
  static boolean noMessage(MethodCallExpr c) {
    String x=c.getNameAsString(); int count=c.getArguments().size();
    if (x.startsWith("assertArrayEquals") || x.startsWith("assertEquals") || x.startsWith("assertNotSame") || x.startsWith("assertSame") || x.startsWith("assertThrows") || x.startsWith("assertThat")) return count < 3;
    if (x.equals("assertFalse") || x.equals("assertNotNull") || x.equals("assertNull") || x.equals("assertTrue")) return count < 2;
    return x.equals("fail") && count < 1;
  }
  public static void main(String[] args) throws Exception {
    Path root=Paths.get(args[0]); Path out=Paths.get(args[1]); List<String> lines=new ArrayList<>();
    lines.add("RelativeFile,Method,Line,RecognizedAssertions,NoMessageAssertions,ConditionalNodes,DuplicateAssertionCalls,CandidateReasons");
    try (var files=Files.walk(root)) {
      for(Path file:files.filter(p->p.toString().endsWith(".java")).sorted().toList()) {
        CompilationUnit cu=JavaParser.parse(file); if(cu==null) continue;
        List<MethodDeclaration> methods=new ArrayList<>();
        cu.accept(new VoidVisitorAdapter<Void>() { @Override public void visit(MethodDeclaration m,Void a){methods.add(m);super.visit(m,a);} },null);
        for(MethodDeclaration m:methods) {
          if(!m.getAnnotationByName("Test").isPresent()) continue;
          Collector c=new Collector(); m.accept(c,null);
          int noMessage=(int)c.calls.stream().filter(ScanReview::noMessage).count();
          Map<String,Integer> freq=new HashMap<>(); for(MethodCallExpr call:c.calls) freq.merge(call.toString(),1,Integer::sum);
          int duplicates=freq.values().stream().mapToInt(n->Math.max(0,n-1)).sum();
          List<String> reasons=new ArrayList<>();
          if(c.calls.size()>1 && noMessage>0) reasons.add("assertion-roulette-candidate");
          if(c.conditions>0) reasons.add("conditional-test-logic-candidate");
          if(duplicates>0) reasons.add("duplicate-assert-candidate");
          if(reasons.isEmpty()) continue;
          String rel=root.relativize(file).toString().replace('\\','/'); int line=m.getBegin().map(p->p.line).orElse(-1);
          lines.add(String.join(",",csv(rel),csv(m.getNameAsString()),Integer.toString(line),Integer.toString(c.calls.size()),Integer.toString(noMessage),Integer.toString(c.conditions),Integer.toString(duplicates),csv(String.join(";",reasons))));
        }
      }
    }
    Files.write(out,lines,java.nio.charset.StandardCharsets.UTF_8);
  }
}